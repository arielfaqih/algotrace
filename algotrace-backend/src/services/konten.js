// Konten belajar untuk API, dibaca langsung dari src/shared/konten.
import { createHash } from 'node:crypto';
import { ALGORITMA, LENCANA, TIPS, KUTIPAN, cariAlgoritma } from '../shared/konten/index.js';
import { BATAS } from '../shared/trace/index.js';

/** Versi konten (hash). Berubah otomatis setiap ada perubahan di src/shared/konten. */
export const VERSI_KONTEN = createHash('sha256').update(JSON.stringify({ ALGORITMA, LENCANA, TIPS, KUTIPAN })).digest('hex').slice(0, 12);

export { cariAlgoritma };

/** Ringkasan algoritma untuk daftar. */
export function ringkasAlgoritma(a) {
  return {
    slug: a.slug,
    nama: a.nama,
    kategori: a.kategori,
    urutan: a.urutan,
    deskripsiSingkat: a.deskripsiSingkat,
    ringkasan: a.ringkasan,
    ikon: a.ikon,
    estimasiMenit: a.estimasiMenit,
    kompleksitas: a.kompleksitas,
    jumlahSoalKuis: a.kuis.length,
  };
}

/** Materi lengkap satu algoritma (tanpa kuis). */
export function detailAlgoritma(a) {
  const { kuis, ...isi } = a;
  return { ...isi, jumlahSoalKuis: kuis.length };
}

/** Seluruh konten dalam satu objek, untuk disimpan aplikasi (cache offline). */
export function semuaKonten() {
  return {
    versi: VERSI_KONTEN,
    batasInput: BATAS,
    algoritma: ALGORITMA,
    lencana: LENCANA,
    tips: TIPS,
    kutipan: KUTIPAN,
  };
}

/** Menilai jawaban kuis. Soal yang tidak dijawab dihitung salah. */
export function nilaiKuis(slug, jawaban) {
  const kuis = cariAlgoritma(slug).kuis;
  const kunci = new Map(kuis.map((s) => [s.id, s.kunci]));
  const dijawab = new Map();
  for (const j of jawaban) {
    if (kunci.has(j.soalId) && !dijawab.has(j.soalId)) dijawab.set(j.soalId, j.pilihan);
  }
  let benar = 0;
  for (const [id, pilihan] of dijawab) if (kunci.get(id) === pilihan) benar++;
  const total = kuis.length;
  return { benar, total, skor: total ? Math.round((100 * benar) / total) : 0 };
}

export { ALGORITMA, LENCANA };
