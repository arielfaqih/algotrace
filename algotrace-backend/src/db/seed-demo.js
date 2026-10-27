// Akun demo agar tim bisa langsung mencoba fitur "Hubungkan akun" di aplikasi.
// Hanya dijalankan lewat `npm run db:setup` atau `npm run db:reset`.
import { randomUUID } from 'node:crypto';
import { daftarkanPengguna, cariPenggunaLewatEmail } from '../services/pengguna.js';
import { catatAktivitas } from '../services/aktivitas.js';
import { cariAlgoritma } from '../services/konten.js';

export const AKUN_DEMO = { nama: 'Raditya', email: 'demo@algotrace.id', kataSandi: 'demo12345' };

const hariLalu = (n) => new Date(Date.now() - n * 24 * 60 * 60 * 1000).toISOString();

/** Jawaban kuis dengan `jumlahBenar` soal pertama dijawab benar. */
function jawabanKuis(slug, jumlahBenar) {
  return cariAlgoritma(slug).kuis.map((s, i) => ({
    soalId: s.id,
    pilihan: i < jumlahBenar ? s.kunci : (s.kunci + 1) % s.pilihan.length,
  }));
}

export async function isiDataDemo() {
  if (cariPenggunaLewatEmail(AKUN_DEMO.email)) {
    console.log('Akun demo sudah ada, dilewati. Pakai `npm run db:reset` untuk mengulang dari awal.');
    return false;
  }
  const pengguna = await daftarkanPengguna(AKUN_DEMO);
  const akt = (hari, jenis, algoritma, tambahan = {}) => ({
    clientId: randomUUID(),
    jenis,
    algoritma,
    dilakukanPada: hariLalu(hari),
    ...tambahan,
  });

  catatAktivitas(pengguna.id, [
    // Linear search: dikuasai dua hari lalu.
    akt(2, 'materi_selesai', 'linear-search'),
    akt(2, 'visualisasi_selesai', 'linear-search'),
    akt(2, 'tebak_langkah', 'linear-search', { benar: 4, total: 5 }),
    akt(2, 'kuis', 'linear-search', { jawaban: jawabanKuis('linear-search', 4) }),
    // Binary search: baru membaca materi kemarin.
    akt(1, 'materi_selesai', 'binary-search'),
    // Bubble sort: sedang dipelajari hari ini.
    akt(0, 'materi_selesai', 'bubble-sort'),
  ]);
  return true;
}
