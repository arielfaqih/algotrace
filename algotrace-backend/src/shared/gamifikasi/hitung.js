// Menghitung seluruh progres dari daftar aktivitas.
//
// Semua angka (poin, level, streak, lencana, status per algoritma) dihitung
// ulang dari riwayat aktivitas, diurutkan berdasarkan waktu. Karena itu
// hasilnya selalu sama, di mana pun dan kapan pun dihitung.
import { POIN, MIN_SOAL_TEBAK, AMBANG_DIKUASAI, JUMLAH_TAHAP, LEVEL } from './aturan.js';

const MS_HARI = 24 * 60 * 60 * 1000;

/** Nomor hari (sejak 1 Januari 1970) menurut zona waktu pengguna. */
export function nomorHari(waktuMs, offsetMenit = 0) {
  return Math.floor((waktuMs + offsetMenit * 60 * 1000) / MS_HARI);
}

/** Level dari jumlah poin, beserta jarak ke level berikutnya. */
export function hitungLevel(poin) {
  let i = 0;
  while (i + 1 < LEVEL.length && poin >= LEVEL[i + 1].poinMinimal) i++;
  const kini = LEVEL[i];
  const berikut = LEVEL[i + 1] ?? null;
  return {
    level: kini.level,
    nama: kini.nama,
    poinMinimal: kini.poinMinimal,
    poinLevelBerikutnya: berikut ? berikut.poinMinimal : null,
    sisaPoin: berikut ? berikut.poinMinimal - poin : 0,
    persen: berikut ? Math.floor((100 * (poin - kini.poinMinimal)) / (berikut.poinMinimal - kini.poinMinimal)) : 100,
  };
}

/** Berapa hari berturut-turut yang berakhir di `hariAkhir`. */
function panjangStreak(hariAktif, hariAkhir) {
  let jumlah = 0;
  while (hariAktif.has(hariAkhir - jumlah)) jumlah++;
  return jumlah;
}

function semuaDikuasai(state, kategori = null) {
  const daftar = [...state.values()].filter((s) => kategori === null || s.kategori === kategori);
  return daftar.length > 0 && daftar.every((s) => s.dikuasai);
}

/** Syarat setiap lencana. Kuncinya harus sama dengan `kode` di konten/lencana.js. */
export const SYARAT_LENCANA = {
  'langkah-pertama': (k) => k.adaTebak,
  'pembaca-tekun': (k) => [...k.state.values()].every((s) => s.materiSelesai),
  'mata-elang': (k) => k.adaTebakSempurna,
  'nilai-sempurna': (k) => k.adaKuisSempurna,
  'ahli-pencarian': (k) => semuaDikuasai(k.state, 'pencarian'),
  'ahli-pengurutan': (k) => semuaDikuasai(k.state, 'pengurutan'),
  'master-algotrace': (k) => semuaDikuasai(k.state),
  'rajin-berlatih': (k) => panjangStreak(k.hariAktif, k.hari) >= 3,
};

function stateAwal(a) {
  return {
    slug: a.slug,
    nama: a.nama,
    kategori: a.kategori,
    urutan: a.urutan,
    adaAktivitas: false,
    materiSelesai: false,
    visualisasiSelesai: false,
    tebak: { sesi: 0, benar: 0, total: 0, akurasiTerbaik: 0 },
    kuis: { percobaan: 0, skorTerbaik: 0, benarTerbaik: 0, totalTerbaik: 0, skorTerakhir: null },
    dikuasai: false,
    dikuasaiPada: null,
    terakhirAktif: null,
  };
}

function rekomendasiDari(daftar) {
  const s = daftar.find((x) => !x.dikuasai);
  if (!s) return null;
  let langkah = 'kuis';
  let teks = s.kuis.percobaan === 0 ? 'Kerjakan kuis singkatnya' : `Raih skor ${AMBANG_DIKUASAI.kuisSkor} di kuis`;
  if (!s.materiSelesai) {
    langkah = 'materi';
    teks = 'Baca materinya dulu';
  } else if (!s.visualisasiSelesai) {
    langkah = 'visualisasi';
    teks = 'Tonton visualisasinya sampai selesai';
  } else if (s.tebakLangkah.akurasiTerbaik < AMBANG_DIKUASAI.tebakAkurasi) {
    langkah = 'tebak';
    teks = s.tebakLangkah.sesi === 0 ? 'Coba latihan Tebak Langkah' : `Raih akurasi ${AMBANG_DIKUASAI.tebakAkurasi}% di Tebak Langkah`;
  }
  return { slug: s.slug, nama: s.nama, langkah, teks };
}

/**
 * @param {Array<{clientId, jenis, algoritma, benar?, total?, skor?, dilakukanPada}>} daftarAktivitas
 * @param {object} opsi
 * @param {Array<{slug, nama, kategori, urutan}>} opsi.algoritma - daftar algoritma yang dikenal
 * @param {Array<{kode, nama, deskripsi, ikon}>} opsi.lencana - daftar lencana
 * @param {number} [opsi.sekarang] - waktu sekarang (ms), untuk streak dan target mingguan
 * @param {number} [opsi.offsetMenit] - selisih zona waktu pengguna dari UTC dalam menit (WIB = 420)
 */
export function hitungProgres(daftarAktivitas, { algoritma, lencana, sekarang = Date.now(), offsetMenit = 0 }) {
  const urut = [...daftarAktivitas].sort(
    (a, b) => Date.parse(a.dilakukanPada) - Date.parse(b.dilakukanPada) || String(a.clientId).localeCompare(String(b.clientId)),
  );
  const state = new Map([...algoritma].sort((a, b) => a.urutan - b.urutan).map((a) => [a.slug, stateAwal(a)]));

  const hariIni = nomorHari(sekarang, offsetMenit);
  // Minggu dimulai hari Senin. Hari ke-0 (1 Januari 1970) adalah hari Kamis.
  const awalMinggu = hariIni - ((hariIni + 3) % 7);

  const poinPerAktivitas = {};
  const dikuasaiOleh = {};
  const poinTebakHarian = new Map();
  const hariAktif = new Set();
  const algoritmaMingguIni = new Set();
  const perolehan = new Map();
  const peristiwa = [];
  let poin = 0;
  let level = 1;
  let benarTotal = 0;
  let soalTotal = 0;
  let latihanSelesai = 0;
  const flag = { adaTebak: false, adaTebakSempurna: false, adaKuisSempurna: false };

  for (const a of urut) {
    const s = state.get(a.algoritma);
    if (!s) continue; // algoritma yang tidak dikenal diabaikan
    const hari = nomorHari(Date.parse(a.dilakukanPada), offsetMenit);
    hariAktif.add(hari);
    if (hari >= awalMinggu) algoritmaMingguIni.add(a.algoritma);
    s.adaAktivitas = true;
    s.terakhirAktif = a.dilakukanPada;
    let p = 0;

    if (a.jenis === 'materi_selesai' && !s.materiSelesai) {
      s.materiSelesai = true;
      p = POIN.materiSelesai;
    }

    if (a.jenis === 'visualisasi_selesai' && !s.visualisasiSelesai) {
      s.visualisasiSelesai = true;
      p = POIN.visualisasiSelesai;
    }

    if (a.jenis === 'tebak_langkah') {
      const { benar, total } = a;
      latihanSelesai++;
      benarTotal += benar;
      soalTotal += total;
      flag.adaTebak = true;
      s.tebak.sesi++;
      s.tebak.benar += benar;
      s.tebak.total += total;
      const sempurna = benar === total && total >= MIN_SOAL_TEBAK;
      if (sempurna) flag.adaTebakSempurna = true;
      if (total >= MIN_SOAL_TEBAK) s.tebak.akurasiTerbaik = Math.max(s.tebak.akurasiTerbaik, Math.round((100 * benar) / total));
      // Batas harian per algoritma agar poin tidak bisa ditimbun dengan mengulang sesi terus-menerus.
      const kunci = `${a.algoritma}:${hari}`;
      const sudah = poinTebakHarian.get(kunci) ?? 0;
      const kotor = benar * POIN.perJawabanBenar + (sempurna ? POIN.bonusSempurna : 0);
      p = Math.max(0, Math.min(kotor, POIN.batasHarianTebak - sudah));
      poinTebakHarian.set(kunci, sudah + p);
    }

    if (a.jenis === 'kuis') {
      const { benar, total } = a;
      const skor = Number.isInteger(a.skor) ? a.skor : Math.round((100 * benar) / total);
      latihanSelesai++;
      benarTotal += benar;
      soalTotal += total;
      s.kuis.percobaan++;
      // Poin hanya dari kenaikan jumlah benar, jadi mengulang kuis yang sama tidak menambah poin.
      p = POIN.perJawabanBenar * Math.max(0, benar - s.kuis.benarTerbaik);
      if (benar > s.kuis.benarTerbaik) {
        s.kuis.benarTerbaik = benar;
        s.kuis.totalTerbaik = total;
      }
      if (skor > s.kuis.skorTerbaik) s.kuis.skorTerbaik = skor;
      s.kuis.skorTerakhir = skor;
      if (skor === 100) flag.adaKuisSempurna = true;
    }

    if (
      !s.dikuasai &&
      s.kuis.skorTerbaik >= AMBANG_DIKUASAI.kuisSkor &&
      s.tebak.akurasiTerbaik >= AMBANG_DIKUASAI.tebakAkurasi
    ) {
      s.dikuasai = true;
      s.dikuasaiPada = a.dilakukanPada;
      dikuasaiOleh[s.slug] = a.clientId;
    }

    poinPerAktivitas[a.clientId] = p;
    poin += p;

    const levelBaru = hitungLevel(poin).level;
    for (let l = level + 1; l <= levelBaru; l++) {
      peristiwa.push({ jenis: 'level', level: l, nama: LEVEL[l - 1].nama, waktu: a.dilakukanPada });
    }
    level = Math.max(level, levelBaru);

    const konteks = { state, hariAktif, hari, ...flag };
    for (const l of lencana) {
      const syarat = SYARAT_LENCANA[l.kode];
      if (!perolehan.has(l.kode) && syarat && syarat(konteks)) {
        perolehan.set(l.kode, a.dilakukanPada);
        peristiwa.push({ jenis: 'lencana', kode: l.kode, nama: l.nama, ikon: l.ikon, waktu: a.dilakukanPada });
      }
    }
  }

  let streak = 0;
  if (hariAktif.has(hariIni)) streak = panjangStreak(hariAktif, hariIni);
  else if (hariAktif.has(hariIni - 1)) streak = panjangStreak(hariAktif, hariIni - 1);

  const daftar = [...state.values()].map((s) => {
    const tahapSelesai = [s.materiSelesai, s.visualisasiSelesai, s.tebak.sesi > 0, s.kuis.percobaan > 0, s.dikuasai].filter(Boolean).length;
    let status = 'belum';
    if (s.dikuasai) status = 'dikuasai';
    else if (s.adaAktivitas) status = 'belajar';
    return {
      slug: s.slug,
      nama: s.nama,
      kategori: s.kategori,
      status,
      tahapSelesai,
      persen: Math.round((100 * tahapSelesai) / JUMLAH_TAHAP),
      materiSelesai: s.materiSelesai,
      visualisasiSelesai: s.visualisasiSelesai,
      tebakLangkah: { ...s.tebak },
      kuis: { ...s.kuis },
      dikuasai: s.dikuasai,
      dikuasaiPada: s.dikuasaiPada,
      terakhirAktif: s.terakhirAktif,
    };
  });

  return {
    ringkasan: {
      poin,
      level: hitungLevel(poin),
      streak: { jumlah: streak, aktifHariIni: hariAktif.has(hariIni) },
      targetMingguan: { selesai: algoritmaMingguIni.size, target: state.size },
      akurasi: soalTotal ? Math.round((100 * benarTotal) / soalTotal) : null,
      latihanSelesai,
      jumlahDikuasai: daftar.filter((a) => a.dikuasai).length,
      algoritma: daftar,
      lencana: lencana.map((l) => ({
        kode: l.kode,
        nama: l.nama,
        deskripsi: l.deskripsi,
        ikon: l.ikon,
        diperoleh: perolehan.has(l.kode),
        diperolehPada: perolehan.get(l.kode) ?? null,
      })),
      rekomendasi: rekomendasiDari(daftar),
      peristiwa: peristiwa.reverse(),
    },
    poinPerAktivitas,
    dikuasaiOleh,
  };
}

/** Lencana yang diperoleh di `sesudah` tetapi belum di `sebelum`. */
export function lencanaBaru(sebelum, sesudah) {
  const lama = new Set(sebelum.lencana.filter((l) => l.diperoleh).map((l) => l.kode));
  return sesudah.lencana.filter((l) => l.diperoleh && !lama.has(l.kode));
}
