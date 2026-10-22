// Menyalin konten dari folder src/data ke database.
// Dijalankan setiap server menyala, jadi cukup edit file di src/data lalu restart.
import { createHash } from 'node:crypto';
import { db, transaksi, siapkanSkema } from './index.js';
import daftarAlgoritma from '../data/algoritma/index.js';
import soalTes from '../data/tes-evaluasi.js';
import daftarLencana from '../data/lencana.js';
import { pseudocodeUntuk } from '../trace/index.js';

let versiKonten = null;

/** Versi konten (hash) agar aplikasi tahu kapan cache offline perlu diperbarui. */
export function ambilVersiKonten() {
  return versiKonten;
}

function cekSoal(s, asal) {
  if (!Array.isArray(s.pilihan) || s.pilihan.length < 2) throw new Error(`Soal ${s.id} (${asal}) butuh minimal 2 pilihan.`);
  if (!Number.isInteger(s.kunci) || s.kunci < 0 || s.kunci >= s.pilihan.length) {
    throw new Error(`Kunci soal ${s.id} (${asal}) di luar rentang pilihan.`);
  }
}

export function sinkronkanKonten() {
  const idSoal = new Set();
  const semuaSoal = [];
  for (const a of daftarAlgoritma) {
    a.kuis.forEach((s, i) => semuaSoal.push({ ...s, algoritma: a.slug, jenis: 'kuis', urutan: i + 1 }));
  }
  soalTes.forEach((s, i) => semuaSoal.push({ ...s, jenis: 'tes', urutan: i + 1 }));
  for (const s of semuaSoal) {
    if (idSoal.has(s.id)) throw new Error(`ID soal ganda: ${s.id}`);
    idSoal.add(s.id);
    cekSoal(s, s.jenis);
  }

  transaksi(() => {
    const simpanAlgoritma = db.prepare(`
      INSERT INTO algoritma (slug, nama, kategori, urutan, ringkasan, materi, pseudocode, kompleksitas, contoh)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT (slug) DO UPDATE SET
        nama = excluded.nama, kategori = excluded.kategori, urutan = excluded.urutan,
        ringkasan = excluded.ringkasan, materi = excluded.materi, pseudocode = excluded.pseudocode,
        kompleksitas = excluded.kompleksitas, contoh = excluded.contoh`);
    for (const a of daftarAlgoritma) {
      simpanAlgoritma.run(
        a.slug,
        a.nama,
        a.kategori,
        a.urutan,
        a.ringkasan,
        JSON.stringify(a.materi),
        JSON.stringify(pseudocodeUntuk(a.slug)),
        JSON.stringify(a.kompleksitas),
        JSON.stringify(a.contoh),
      );
    }

    const simpanSoal = db.prepare(`
      INSERT INTO soal (id, algoritma, jenis, urutan, pertanyaan, pilihan, kunci, pembahasan)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT (id) DO UPDATE SET
        algoritma = excluded.algoritma, jenis = excluded.jenis, urutan = excluded.urutan,
        pertanyaan = excluded.pertanyaan, pilihan = excluded.pilihan, kunci = excluded.kunci,
        pembahasan = excluded.pembahasan`);
    for (const s of semuaSoal) {
      simpanSoal.run(s.id, s.algoritma, s.jenis, s.urutan, s.pertanyaan, JSON.stringify(s.pilihan), s.kunci, s.pembahasan);
    }
    // Hapus soal yang sudah tidak ada di file konten.
    const daftarId = db.prepare('SELECT id FROM soal').all().map((r) => r.id);
    const hapus = db.prepare('DELETE FROM soal WHERE id = ?');
    for (const id of daftarId) if (!idSoal.has(id)) hapus.run(id);

    const simpanLencana = db.prepare(`
      INSERT INTO lencana (kode, nama, deskripsi, ikon, urutan) VALUES (?, ?, ?, ?, ?)
      ON CONFLICT (kode) DO UPDATE SET
        nama = excluded.nama, deskripsi = excluded.deskripsi, ikon = excluded.ikon, urutan = excluded.urutan`);
    daftarLencana.forEach((l, i) => simpanLencana.run(l.kode, l.nama, l.deskripsi, l.ikon, i + 1));
  });

  versiKonten = createHash('sha256')
    .update(JSON.stringify({ daftarAlgoritma, soalTes, daftarLencana }))
    .digest('hex')
    .slice(0, 12);
}

/** Dipanggil saat server dan pengujian dimulai. */
export function siapkanDatabase() {
  siapkanSkema();
  sinkronkanKonten();
}
