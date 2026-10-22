// Data demo agar tim frontend bisa langsung mencoba tanpa membuat akun dulu.
// Hanya dijalankan lewat `npm run db:setup` atau `npm run db:reset`.
import { randomUUID } from 'node:crypto';
import { db } from './index.js';
import { daftarkanPengguna, cariPenggunaLewatEmail } from '../services/pengguna.js';
import { catatAktivitas } from '../services/progres.js';
import { simpanHasilTes, simpanSus } from '../services/evaluasi.js';

export const AKUN_DEMO = {
  guru: { nama: 'Bu Rina Wulandari', email: 'guru@algotrace.id', kataSandi: 'guru12345', peran: 'guru', sekolah: 'SMA Negeri Contoh' },
  siswa: [
    { nama: 'Alya Putri', email: 'siswa1@algotrace.id', kataSandi: 'siswa12345', peran: 'siswa', sekolah: 'SMA Negeri Contoh' },
    { nama: 'Bima Pratama', email: 'siswa2@algotrace.id', kataSandi: 'siswa12345', peran: 'siswa', sekolah: 'SMA Negeri Contoh' },
    { nama: 'Citra Lestari', email: 'siswa3@algotrace.id', kataSandi: 'siswa12345', peran: 'siswa', sekolah: 'SMA Negeri Contoh' },
  ],
  kodeKelas: 'DEMO10',
};

const hariLalu = (n) => new Date(Date.now() - n * 24 * 60 * 60 * 1000).toISOString();

function jawabanKuis(slug, jumlahBenar) {
  const soal = db.prepare(`SELECT id, kunci, pilihan FROM soal WHERE algoritma = ? AND jenis = 'kuis' ORDER BY urutan`).all(slug);
  return soal.map((s, i) => ({ soalId: s.id, pilihan: i < jumlahBenar ? s.kunci : (s.kunci + 1) % JSON.parse(s.pilihan).length }));
}

function jawabanTes(jumlahBenar) {
  const soal = db.prepare(`SELECT id, kunci, pilihan FROM soal WHERE jenis = 'tes' ORDER BY urutan`).all();
  return soal.map((s, i) => ({ soalId: s.id, pilihan: i < jumlahBenar ? s.kunci : (s.kunci + 1) % JSON.parse(s.pilihan).length }));
}

function aktivitasBelajar(slug, { hari, tebakBenar, kuisBenar }) {
  const waktu = hariLalu(hari);
  return [
    { clientId: randomUUID(), jenis: 'materi_selesai', algoritma: slug, dilakukanPada: waktu },
    { clientId: randomUUID(), jenis: 'visualisasi_selesai', algoritma: slug, dilakukanPada: waktu },
    { clientId: randomUUID(), jenis: 'tebak_langkah', algoritma: slug, benar: tebakBenar, total: 8, dilakukanPada: waktu },
    { clientId: randomUUID(), jenis: 'kuis', algoritma: slug, jawaban: jawabanKuis(slug, kuisBenar), dilakukanPada: waktu },
  ];
}

export async function isiDataDemo() {
  if (cariPenggunaLewatEmail(AKUN_DEMO.guru.email)) {
    console.log('Data demo sudah ada, dilewati. Pakai `npm run db:reset` untuk mengulang dari awal.');
    return false;
  }

  const guru = await daftarkanPengguna(AKUN_DEMO.guru);
  const siswa = [];
  for (const s of AKUN_DEMO.siswa) siswa.push(await daftarkanPengguna(s));

  const { lastInsertRowid } = db
    .prepare('INSERT INTO kelas (nama, kode, guru_id) VALUES (?, ?, ?)')
    .run('X-1 Informatika', AKUN_DEMO.kodeKelas, guru.id);
  const kelasId = Number(lastInsertRowid);
  for (const s of siswa) db.prepare('INSERT INTO anggota_kelas (kelas_id, siswa_id) VALUES (?, ?)').run(kelasId, s.id);

  const [alya, bima] = siswa;
  // Alya: rajin, sudah menguasai dua algoritma pencarian.
  catatAktivitas(alya.id, [
    ...aktivitasBelajar('linear-search', { hari: 3, tebakBenar: 8, kuisBenar: 5 }),
    ...aktivitasBelajar('binary-search', { hari: 2, tebakBenar: 7, kuisBenar: 4 }),
    ...aktivitasBelajar('bubble-sort', { hari: 1, tebakBenar: 5, kuisBenar: 3 }),
  ]);
  // Bima: baru mulai.
  catatAktivitas(bima.id, aktivitasBelajar('linear-search', { hari: 1, tebakBenar: 6, kuisBenar: 3 }));
  // Citra belum belajar sama sekali (untuk contoh status "belum").

  simpanHasilTes(alya.id, 'pretest', jawabanTes(4));
  simpanHasilTes(alya.id, 'posttest', jawabanTes(9));
  simpanHasilTes(bima.id, 'pretest', jawabanTes(3));
  simpanSus(alya.id, [5, 2, 4, 1, 4, 2, 5, 1, 4, 2]);

  return true;
}
