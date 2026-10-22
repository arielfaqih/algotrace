// Evaluasi untuk uji coba ke pengguna: pre-test, post-test, N-gain, dan SUS.
import { db, bacaJson } from '../db/index.js';
import { AppError } from '../utils/AppError.js';

const bulat = (x, angka = 2) => (x === null ? null : Math.round(x * 10 ** angka) / 10 ** angka);
const rataRata = (daftar) => (daftar.length ? daftar.reduce((a, b) => a + b, 0) / daftar.length : null);

/**
 * Skor SUS (Brooke, 1996): butir ganjil bernilai (jawaban − 1), butir genap (5 − jawaban),
 * lalu jumlahnya dikali 2,5 sehingga skor berada di rentang 0–100.
 */
export function hitungSkorSus(jawaban) {
  const jumlah = jawaban.reduce((total, nilai, i) => total + (i % 2 === 0 ? nilai - 1 : 5 - nilai), 0);
  return jumlah * 2.5;
}

/**
 * Kategori penerimaan SUS mengikuti rentang acceptability Bangor dkk. (2008).
 * Sebagai pembanding, rata-rata skor SUS dari banyak penelitian sekitar 68 (Sauro, 2011).
 */
export function kategoriSus(skor) {
  if (skor === null) return null;
  if (skor >= 70) return 'Dapat diterima';
  if (skor >= 50) return 'Marginal';
  return 'Tidak dapat diterima';
}

/** N-gain ternormalisasi (Hake, 1998): (post − pre) / (100 − pre). */
export function hitungNGain(pre, post) {
  if (pre === null || pre === undefined || post === null || post === undefined || pre >= 100) return null;
  return (post - pre) / (100 - pre);
}

export function kategoriNGain(g) {
  if (g === null) return null;
  if (g >= 0.7) return 'tinggi';
  if (g >= 0.3) return 'sedang';
  return 'rendah';
}

function ambilSoalTes() {
  return db.prepare(`SELECT * FROM soal WHERE jenis = 'tes' ORDER BY urutan`).all();
}

/** Soal tes untuk aplikasi. Kunci jawaban tidak ikut dikirim. */
export function soalTesUntukSiswa() {
  return ambilSoalTes().map((s) => ({
    id: s.id,
    algoritma: s.algoritma,
    pertanyaan: s.pertanyaan,
    pilihan: bacaJson(s.pilihan),
  }));
}

function nilaiTes(jawaban) {
  const soal = ambilSoalTes();
  const pilihanSiswa = new Map();
  for (const j of jawaban) if (!pilihanSiswa.has(j.soalId)) pilihanSiswa.set(j.soalId, j.pilihan);
  const rincian = soal.map((s) => {
    const pilihan = pilihanSiswa.has(s.id) ? pilihanSiswa.get(s.id) : null;
    return { soalId: s.id, pilihan, benar: pilihan === s.kunci };
  });
  const benar = rincian.filter((r) => r.benar).length;
  return { benar, total: soal.length, skor: soal.length ? Math.round((100 * benar) / soal.length) : 0, rincian, soal };
}

function ambilHasilTes(penggunaId, jenis) {
  return db.prepare('SELECT * FROM hasil_tes WHERE pengguna_id = ? AND jenis = ?').get(penggunaId, jenis);
}

/** Menyimpan pre-test atau post-test. Masing-masing hanya bisa dikerjakan sekali. */
export function simpanHasilTes(penggunaId, jenis, jawaban) {
  if (ambilHasilTes(penggunaId, jenis)) {
    throw new AppError(409, 'TES_SUDAH_DIKERJAKAN', `Kamu sudah mengerjakan ${jenis}.`);
  }
  const pre = ambilHasilTes(penggunaId, 'pretest');
  if (jenis === 'posttest' && !pre) {
    throw new AppError(409, 'PRETEST_BELUM_DIKERJAKAN', 'Kerjakan pretest terlebih dahulu.');
  }

  const { benar, total, skor, rincian, soal } = nilaiTes(jawaban);
  db.prepare('INSERT INTO hasil_tes (pengguna_id, jenis, benar, total, skor, rincian) VALUES (?, ?, ?, ?, ?, ?)').run(
    penggunaId,
    jenis,
    benar,
    total,
    skor,
    JSON.stringify(rincian),
  );

  if (jenis === 'pretest') {
    // Kunci tidak ditampilkan setelah pretest agar post-test tetap mengukur pemahaman.
    return { jenis, benar, total, skor, catatan: 'Pembahasan soal akan ditampilkan setelah posttest.' };
  }

  const g = hitungNGain(pre.skor, skor);
  const soalPerId = new Map(soal.map((s) => [s.id, s]));
  return {
    jenis,
    benar,
    total,
    skor,
    pretest: pre.skor,
    nGain: { nilai: bulat(g), kategori: kategoriNGain(g) },
    pembahasan: rincian.map((r) => {
      const s = soalPerId.get(r.soalId);
      return { soalId: r.soalId, pertanyaan: s.pertanyaan, pilihanKamu: r.pilihan, kunci: s.kunci, benar: r.benar, pembahasan: s.pembahasan };
    }),
  };
}

export function simpanSus(penggunaId, jawaban) {
  if (db.prepare('SELECT 1 FROM hasil_sus WHERE pengguna_id = ?').get(penggunaId)) {
    throw new AppError(409, 'SUS_SUDAH_DIISI', 'Kamu sudah mengisi kuesioner ini.');
  }
  const skor = hitungSkorSus(jawaban);
  db.prepare('INSERT INTO hasil_sus (pengguna_id, jawaban, skor) VALUES (?, ?, ?)').run(penggunaId, JSON.stringify(jawaban), skor);
  return { skor, kategori: kategoriSus(skor) };
}

export function hasilEvaluasiPengguna(penggunaId) {
  const format = (r) => (r ? { skor: r.skor, benar: r.benar, total: r.total, dikerjakanPada: r.dikerjakan_pada } : null);
  const pre = ambilHasilTes(penggunaId, 'pretest');
  const post = ambilHasilTes(penggunaId, 'posttest');
  const sus = db.prepare('SELECT * FROM hasil_sus WHERE pengguna_id = ?').get(penggunaId);
  const g = hitungNGain(pre?.skor, post?.skor);
  return {
    pretest: format(pre),
    posttest: format(post),
    nGain: g === null ? null : { nilai: bulat(g), kategori: kategoriNGain(g) },
    sus: sus ? { skor: sus.skor, kategori: kategoriSus(sus.skor), diisiPada: sus.diisi_pada } : null,
  };
}

/**
 * Rekap evaluasi untuk guru: semua siswa di kelas miliknya,
 * atau satu kelas saja jika kelasId diisi.
 */
export function ringkasanEvaluasi(guruId, kelasId = null) {
  const siswa = db
    .prepare(
      `WITH cakupan AS (
         SELECT DISTINCT ak.siswa_id AS id FROM anggota_kelas ak
         JOIN kelas k ON k.id = ak.kelas_id
         WHERE k.guru_id = ? AND (? IS NULL OR k.id = ?)
       )
       SELECT p.id, p.nama,
              pre.skor AS pretest, pre.rincian AS rincian_pre,
              post.skor AS posttest, post.rincian AS rincian_post,
              s.skor AS sus
       FROM cakupan c
       JOIN pengguna p ON p.id = c.id
       LEFT JOIN hasil_tes pre ON pre.pengguna_id = p.id AND pre.jenis = 'pretest'
       LEFT JOIN hasil_tes post ON post.pengguna_id = p.id AND post.jenis = 'posttest'
       LEFT JOIN hasil_sus s ON s.pengguna_id = p.id
       ORDER BY p.nama`,
    )
    .all(guruId, kelasId, kelasId);

  const perSiswa = siswa.map((s) => {
    const g = hitungNGain(s.pretest, s.posttest);
    return {
      id: s.id,
      nama: s.nama,
      pretest: s.pretest,
      posttest: s.posttest,
      nGain: bulat(g),
      kategoriNGain: kategoriNGain(g),
      sus: s.sus,
    };
  });

  const skorPre = perSiswa.map((s) => s.pretest).filter((x) => x !== null);
  const skorPost = perSiswa.map((s) => s.posttest).filter((x) => x !== null);
  const daftarGain = siswa.map((s) => hitungNGain(s.pretest, s.posttest)).filter((x) => x !== null);
  const skorSus = perSiswa.map((s) => s.sus).filter((x) => x !== null);
  const gainRata = rataRata(daftarGain);
  const susRata = rataRata(skorSus);

  // Persentase siswa yang menjawab benar per soal, sebelum dan sesudah.
  const perSoal = ambilSoalTes().map((soal) => {
    const persen = (kolom) => {
      const daftar = siswa.filter((s) => s[kolom]).map((s) => bacaJson(s[kolom]).find((r) => r.soalId === soal.id));
      const terjawab = daftar.filter(Boolean);
      return terjawab.length ? Math.round((100 * terjawab.filter((r) => r.benar).length) / terjawab.length) : null;
    };
    return { soalId: soal.id, algoritma: soal.algoritma, persenBenarPretest: persen('rincian_pre'), persenBenarPosttest: persen('rincian_post') };
  });

  return {
    jumlahSiswa: siswa.length,
    pretest: { jumlah: skorPre.length, rataRata: bulat(rataRata(skorPre), 1) },
    posttest: { jumlah: skorPost.length, rataRata: bulat(rataRata(skorPost), 1) },
    nGain: {
      jumlah: daftarGain.length,
      rataRata: bulat(gainRata),
      kategori: kategoriNGain(gainRata),
      sebaran: {
        tinggi: daftarGain.filter((g) => kategoriNGain(g) === 'tinggi').length,
        sedang: daftarGain.filter((g) => kategoriNGain(g) === 'sedang').length,
        rendah: daftarGain.filter((g) => kategoriNGain(g) === 'rendah').length,
      },
    },
    sus: { jumlah: skorSus.length, rataRata: bulat(susRata, 1), kategori: kategoriSus(susRata) },
    perSoal,
    siswa: perSiswa,
  };
}
