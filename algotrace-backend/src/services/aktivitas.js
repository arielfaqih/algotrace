// Mencatat aktivitas belajar dan menghitung progres.
//
// Alur offline-first: aplikasi menyimpan aktivitas di HP, lalu mengirimnya
// (satu per satu atau sekaligus) saat ada internet. Setiap aktivitas membawa
// clientId unik, sehingga aktivitas yang terkirim dua kali hanya dicatat sekali.
import { db, transaksi } from '../db/index.js';
import { hitungProgres, lencanaBaru } from '../shared/gamifikasi/index.js';
import { ALGORITMA, LENCANA, cariAlgoritma, nilaiKuis } from './konten.js';

// Hari dihitung menurut WIB (UTC+7) untuk streak dan batas harian.
const OFFSET_WIB = 7 * 60;

function bacaAktivitas(penggunaId) {
  return db
    .prepare(
      `SELECT client_id, jenis, algoritma, benar, total, skor, durasi_detik, dilakukan_pada
       FROM aktivitas WHERE pengguna_id = ? ORDER BY dilakukan_pada, id`,
    )
    .all(penggunaId)
    .map((r) => ({
      clientId: r.client_id,
      jenis: r.jenis,
      algoritma: r.algoritma,
      benar: r.benar,
      total: r.total,
      skor: r.skor,
      durasiDetik: r.durasi_detik,
      dilakukanPada: r.dilakukan_pada,
    }));
}

function hitung(aktivitas) {
  return hitungProgres(aktivitas, { algoritma: ALGORITMA, lencana: LENCANA, offsetMenit: OFFSET_WIB });
}

/** Ringkasan progres pengguna: poin, level, streak, progres per algoritma, lencana. */
export function ringkasanProgres(penggunaId) {
  return hitung(bacaAktivitas(penggunaId)).ringkasan;
}

/** Waktu aktivitas dari HP. Jika jam HP lebih cepat dari server, dipakai waktu server. */
function waktuAktivitas(teks) {
  const kini = Date.now();
  return new Date(teks ? Math.min(Date.parse(teks), kini) : kini).toISOString();
}

/** Mencatat satu atau banyak aktivitas dalam satu transaksi. */
export function catatAktivitas(penggunaId, daftar) {
  return transaksi(() => {
    const lama = bacaAktivitas(penggunaId);
    const sebelum = hitung(lama).ringkasan;
    const sudahAda = new Set(lama.map((a) => a.clientId));
    const simpan = db.prepare(
      `INSERT INTO aktivitas (pengguna_id, client_id, jenis, algoritma, benar, total, skor, durasi_detik, dilakukan_pada)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    );

    const hasil = daftar.map((a) => {
      const dasar = { clientId: a.clientId, jenis: a.jenis, algoritma: a.algoritma };
      if (sudahAda.has(a.clientId)) return { ...dasar, status: 'duplikat' };
      if (!cariAlgoritma(a.algoritma)) {
        return { ...dasar, status: 'ditolak', alasan: `Algoritma "${a.algoritma}" tidak dikenal.` };
      }
      let nilai = null;
      if (a.jenis === 'kuis') nilai = nilaiKuis(a.algoritma, a.jawaban);
      if (a.jenis === 'tebak_langkah') nilai = { benar: a.benar, total: a.total, skor: Math.round((100 * a.benar) / a.total) };

      simpan.run(
        penggunaId,
        a.clientId,
        a.jenis,
        a.algoritma,
        nilai?.benar ?? null,
        nilai?.total ?? null,
        nilai?.skor ?? null,
        a.durasiDetik ?? null,
        waktuAktivitas(a.dilakukanPada),
      );
      sudahAda.add(a.clientId);
      return { ...dasar, status: 'diterima', ...(nilai ?? {}) };
    });

    const { ringkasan, poinPerAktivitas, dikuasaiOleh } = hitung(bacaAktivitas(penggunaId));
    const dikuasaiOlehAktivitas = new Set(Object.values(dikuasaiOleh));
    const hasilLengkap = hasil.map((h) => {
      if (h.status !== 'diterima') return { ...h, poin: 0 };
      return {
        ...h,
        poin: poinPerAktivitas[h.clientId] ?? 0,
        ...(dikuasaiOlehAktivitas.has(h.clientId) ? { algoritmaDikuasai: true } : {}),
      };
    });

    return {
      hasil: hasilLengkap,
      poinDiperoleh: ringkasan.poin - sebelum.poin,
      lencanaBaru: lencanaBaru(sebelum, ringkasan),
      ringkasan,
    };
  });
}

/** Riwayat aktivitas terbaru, beserta poin yang diperoleh masing-masing. */
export function riwayatAktivitas(penggunaId, batas) {
  const semua = bacaAktivitas(penggunaId);
  const { poinPerAktivitas } = hitung(semua);
  return semua
    .slice(-batas)
    .reverse()
    .map((a) => ({ ...a, poin: poinPerAktivitas[a.clientId] ?? 0 }));
}
