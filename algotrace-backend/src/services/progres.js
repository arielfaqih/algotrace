// Mencatat aktivitas belajar, menghitung poin, dan menyusun ringkasan progres.
//
// Alur offline-first: aplikasi menyimpan aktivitas di HP, lalu mengirimnya
// (satu per satu atau sekaligus) saat ada internet. Setiap aktivitas membawa
// clientId unik, sehingga aktivitas yang terkirim dua kali hanya dicatat sekali.
import { db, transaksi, sekarang } from '../db/index.js';
import config from '../config/index.js';
import { POIN, AMBANG_DIKUASAI, MIN_SOAL_TEBAK } from '../config/gamifikasi.js';
import { totalPoin, hitungLevel, periksaLencana, formatLencana } from './gamifikasi.js';

function ambilAtauBuatProgres(penggunaId, slug) {
  db.prepare('INSERT INTO progres (pengguna_id, algoritma) VALUES (?, ?) ON CONFLICT DO NOTHING').run(penggunaId, slug);
  return db.prepare('SELECT * FROM progres WHERE pengguna_id = ? AND algoritma = ?').get(penggunaId, slug);
}

/** Waktu aktivitas dari HP. Jika jam HP lebih cepat dari server, dipakai waktu server. */
function waktuAktivitas(teks) {
  const kini = Date.now();
  const waktu = teks ? Math.min(Date.parse(teks), kini) : kini;
  return new Date(waktu).toISOString();
}

/** Menilai ulang jawaban kuis di server. Soal yang tidak dijawab dihitung salah. */
function nilaiKuis(slug, jawaban) {
  const soal = db.prepare(`SELECT id, kunci FROM soal WHERE algoritma = ? AND jenis = 'kuis'`).all(slug);
  const kunci = new Map(soal.map((s) => [s.id, s.kunci]));
  const dijawab = new Map();
  for (const j of jawaban) {
    if (kunci.has(j.soalId) && !dijawab.has(j.soalId)) dijawab.set(j.soalId, j.pilihan);
  }
  let benar = 0;
  for (const [id, pilihan] of dijawab) if (kunci.get(id) === pilihan) benar++;
  const total = soal.length;
  return { benar, total, skor: total ? Math.round((100 * benar) / total) : 0 };
}

function prosesSatuAktivitas(penggunaId, a) {
  const dasar = { clientId: a.clientId, jenis: a.jenis, algoritma: a.algoritma };

  if (db.prepare('SELECT 1 FROM aktivitas WHERE pengguna_id = ? AND client_id = ?').get(penggunaId, a.clientId)) {
    return { ...dasar, status: 'duplikat', poin: 0 };
  }
  if (!db.prepare('SELECT 1 FROM algoritma WHERE slug = ?').get(a.algoritma)) {
    return { ...dasar, status: 'ditolak', poin: 0, alasan: `Algoritma "${a.algoritma}" tidak dikenal.` };
  }

  const waktu = waktuAktivitas(a.dilakukanPada);
  const p = ambilAtauBuatProgres(penggunaId, a.algoritma);
  const ubah = {}; // kolom tabel progres yang berubah
  let poin = 0;
  let nilai = null; // { benar, total, skor } untuk tebak_langkah dan kuis

  if (a.jenis === 'materi_selesai' && !p.materi_selesai) {
    poin = POIN.materiSelesai;
    ubah.materi_selesai = 1;
  }

  if (a.jenis === 'visualisasi_selesai' && !p.visualisasi_selesai) {
    poin = POIN.visualisasiSelesai;
    ubah.visualisasi_selesai = 1;
  }

  if (a.jenis === 'tebak_langkah') {
    const { benar, total } = a;
    nilai = { benar, total, skor: Math.round((100 * benar) / total) };
    const sempurna = benar === total && total >= MIN_SOAL_TEBAK;
    const poinSesi = benar * POIN.tebakPerBenar + (sempurna ? POIN.tebakBonusSempurna : 0);
    // Batas harian per algoritma agar poin tidak bisa ditimbun dengan mengulang sesi terus-menerus.
    const poinHariIni = db
      .prepare(
        `SELECT COALESCE(SUM(poin), 0) AS n FROM aktivitas
         WHERE pengguna_id = ? AND algoritma = ? AND jenis = 'tebak_langkah'
           AND date(dilakukan_pada, ?) = date(?, ?)`,
      )
      .get(penggunaId, a.algoritma, config.zonaWaktuSqlite, waktu, config.zonaWaktuSqlite).n;
    poin = Math.max(0, Math.min(poinSesi, POIN.tebakBatasHarian - poinHariIni));

    ubah.tebak_sesi = p.tebak_sesi + 1;
    ubah.tebak_benar = p.tebak_benar + benar;
    ubah.tebak_total = p.tebak_total + total;
    if (total >= MIN_SOAL_TEBAK && nilai.skor > p.tebak_akurasi_terbaik) ubah.tebak_akurasi_terbaik = nilai.skor;
  }

  if (a.jenis === 'kuis') {
    nilai = nilaiKuis(a.algoritma, a.jawaban);
    // Poin hanya dari kenaikan jumlah benar, jadi mengulang kuis yang sama tidak menambah poin.
    poin = POIN.kuisPerBenar * Math.max(0, nilai.benar - p.kuis_benar_terbaik);
    ubah.kuis_percobaan = p.kuis_percobaan + 1;
    if (nilai.benar > p.kuis_benar_terbaik) ubah.kuis_benar_terbaik = nilai.benar;
    if (nilai.skor > p.kuis_skor_terbaik) ubah.kuis_skor_terbaik = nilai.skor;
  }

  const setelah = { ...p, ...ubah };
  const baruDikuasai =
    !p.dikuasai &&
    setelah.kuis_skor_terbaik >= AMBANG_DIKUASAI.kuisSkor &&
    setelah.tebak_akurasi_terbaik >= AMBANG_DIKUASAI.tebakAkurasi;
  if (baruDikuasai) {
    ubah.dikuasai = 1;
    ubah.dikuasai_pada = waktu;
  }

  db.prepare(
    `INSERT INTO aktivitas (pengguna_id, client_id, jenis, algoritma, benar, total, skor, durasi_detik, poin, dilakukan_pada)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  ).run(
    penggunaId,
    a.clientId,
    a.jenis,
    a.algoritma,
    nilai?.benar ?? null,
    nilai?.total ?? null,
    nilai?.skor ?? null,
    a.durasiDetik ?? null,
    poin,
    waktu,
  );

  const kolom = Object.keys(ubah); // nama kolom berasal dari kode ini, bukan dari input pengguna
  if (kolom.length > 0) {
    db.prepare(
      `UPDATE progres SET ${kolom.map((k) => `${k} = ?`).join(', ')}, diperbarui_pada = ?
       WHERE pengguna_id = ? AND algoritma = ?`,
    ).run(...kolom.map((k) => ubah[k]), sekarang(), penggunaId, a.algoritma);
  }

  return { ...dasar, status: 'diterima', poin, ...(nilai ?? {}), ...(baruDikuasai ? { algoritmaDikuasai: true } : {}) };
}

/** Mencatat satu atau banyak aktivitas dalam satu transaksi. */
export function catatAktivitas(penggunaId, daftar) {
  return transaksi(() => {
    const hasil = daftar.map((a) => prosesSatuAktivitas(penggunaId, a));
    const lencanaBaru = periksaLencana(penggunaId);
    return {
      hasil,
      poinDiperoleh: hasil.reduce((jumlah, h) => jumlah + h.poin, 0),
      lencanaBaru,
    };
  });
}

function statusProgres(r) {
  if (r.dikuasai) return 'dikuasai';
  return r.ada ? 'belajar' : 'belum';
}

export function formatProgres(r) {
  return {
    slug: r.slug,
    nama: r.nama,
    kategori: r.kategori,
    status: statusProgres(r),
    materiSelesai: Boolean(r.materi_selesai),
    visualisasiSelesai: Boolean(r.visualisasi_selesai),
    tebakLangkah: {
      sesi: r.tebak_sesi ?? 0,
      benar: r.tebak_benar ?? 0,
      total: r.tebak_total ?? 0,
      akurasiTerbaik: r.tebak_akurasi_terbaik ?? 0,
    },
    kuis: { percobaan: r.kuis_percobaan ?? 0, skorTerbaik: r.kuis_skor_terbaik ?? 0 },
    dikuasai: Boolean(r.dikuasai),
    dikuasaiPada: r.dikuasai_pada ?? null,
  };
}

/** Ringkasan lengkap: poin, level, progres per algoritma, dan lencana. */
export function ringkasanProgres(penggunaId) {
  const poin = totalPoin(penggunaId);
  const algoritma = db
    .prepare(
      `SELECT a.slug, a.nama, a.kategori, p.pengguna_id IS NOT NULL AS ada,
              p.materi_selesai, p.visualisasi_selesai, p.tebak_sesi, p.tebak_benar, p.tebak_total,
              p.tebak_akurasi_terbaik, p.kuis_percobaan, p.kuis_skor_terbaik, p.dikuasai, p.dikuasai_pada
       FROM algoritma a
       LEFT JOIN progres p ON p.algoritma = a.slug AND p.pengguna_id = ?
       ORDER BY a.urutan`,
    )
    .all(penggunaId)
    .map(formatProgres);
  const lencana = db
    .prepare(
      `SELECT l.*, lp.diperoleh_pada FROM lencana l
       LEFT JOIN lencana_pengguna lp ON lp.lencana = l.kode AND lp.pengguna_id = ?
       ORDER BY l.urutan`,
    )
    .all(penggunaId)
    .map((l) => formatLencana(l, l.diperoleh_pada));
  return {
    poin,
    level: hitungLevel(poin),
    jumlahDikuasai: algoritma.filter((a) => a.dikuasai).length,
    algoritma,
    lencana,
  };
}

export function riwayatAktivitas(penggunaId, batas = 50) {
  return db
    .prepare(
      `SELECT * FROM aktivitas WHERE pengguna_id = ?
       ORDER BY dilakukan_pada DESC, id DESC LIMIT ?`,
    )
    .all(penggunaId, batas)
    .map((r) => ({
      id: r.id,
      clientId: r.client_id,
      jenis: r.jenis,
      algoritma: r.algoritma,
      benar: r.benar,
      total: r.total,
      skor: r.skor,
      durasiDetik: r.durasi_detik,
      poin: r.poin,
      dilakukanPada: r.dilakukan_pada,
    }));
}
