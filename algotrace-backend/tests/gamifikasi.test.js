// Pengujian perhitungan poin, level, streak, penguasaan, dan lencana (tanpa server).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { hitungProgres, hitungLevel, lencanaBaru, POIN } from '../src/shared/gamifikasi/index.js';
import { ALGORITMA, LENCANA } from '../src/shared/konten/index.js';

// Senin, 26 Oktober 2026 pukul 10.00 WIB.
const SEKARANG = Date.parse('2026-10-26T03:00:00Z');
const WIB = 420;
const jam = (h) => new Date(SEKARANG + h * 60 * 60 * 1000).toISOString();
const hari = (d) => jam(d * 24);

let n = 0;
const akt = (jenis, algoritma, waktu, tambahan = {}) => ({ clientId: `a${++n}`, jenis, algoritma, dilakukanPada: waktu, ...tambahan });
const hitung = (daftar, sekarang = SEKARANG) => hitungProgres(daftar, { algoritma: ALGORITMA, lencana: LENCANA, sekarang, offsetMenit: WIB });

test('tanpa aktivitas semuanya nol', () => {
  const { ringkasan: r } = hitung([]);
  assert.equal(r.poin, 0);
  assert.equal(r.level.level, 1);
  assert.deepEqual(r.streak, { jumlah: 0, aktifHariIni: false });
  assert.equal(r.akurasi, null);
  assert.ok(r.algoritma.every((a) => a.status === 'belum' && a.persen === 0));
  assert.ok(r.lencana.every((l) => !l.diperoleh));
  assert.deepEqual(r.rekomendasi, { slug: 'linear-search', nama: 'Linear Search', langkah: 'materi', teks: 'Baca materinya dulu' });
});

test('poin materi dan visualisasi hanya sekali per algoritma', () => {
  const { ringkasan: r, poinPerAktivitas: p } = hitung([
    akt('materi_selesai', 'bubble-sort', jam(-3)),
    akt('materi_selesai', 'bubble-sort', jam(-2)),
    akt('visualisasi_selesai', 'bubble-sort', jam(-1)),
  ]);
  assert.deepEqual(Object.values(p), [POIN.materiSelesai, 0, POIN.visualisasiSelesai]); // berurutan waktu
  assert.equal(r.poin, 20);
  assert.equal(r.algoritma.find((a) => a.slug === 'bubble-sort').persen, 40);
});

test('Tebak Langkah: 10 per benar, bonus sempurna, dan batas harian per algoritma', () => {
  const daftar = [
    akt('tebak_langkah', 'bubble-sort', jam(-5), { benar: 4, total: 5 }), // 40
    akt('tebak_langkah', 'bubble-sort', jam(-4), { benar: 5, total: 5 }), // 50 + 10 bonus = 60, pas sisa batas harian
    akt('tebak_langkah', 'bubble-sort', jam(-3), { benar: 5, total: 5 }), // batas 100 tercapai → 0
    akt('tebak_langkah', 'linear-search', jam(-2), { benar: 3, total: 3 }), // kilat: tanpa bonus → 30
    akt('tebak_langkah', 'bubble-sort', hari(-1), { benar: 2, total: 5 }), // kemarin, batasnya terpisah → 20
  ];
  const { poinPerAktivitas: p } = hitung(daftar);
  assert.deepEqual(daftar.map((a) => p[a.clientId]), [40, 60, 0, 30, 20]);
});

test('kuis: poin hanya dari kenaikan jumlah benar', () => {
  const { ringkasan: r, poinPerAktivitas: p } = hitung([
    akt('kuis', 'linear-search', jam(-3), { benar: 3, total: 5 }),
    akt('kuis', 'linear-search', jam(-2), { benar: 5, total: 5 }),
    akt('kuis', 'linear-search', jam(-1), { benar: 4, total: 5 }),
  ]);
  assert.deepEqual(Object.values(p), [30, 20, 0]); // berurutan waktu
  const kuis = r.algoritma[0].kuis;
  assert.deepEqual([kuis.percobaan, kuis.skorTerbaik, kuis.benarTerbaik, kuis.totalTerbaik, kuis.skorTerakhir], [3, 100, 5, 5, 80]);
  assert.ok(r.lencana.find((l) => l.kode === 'nilai-sempurna').diperoleh);
});

test('dikuasai butuh kuis ≥ 80 dan akurasi Tebak Langkah ≥ 80% pada sesi minimal 5 soal', () => {
  const awal = [akt('kuis', 'linear-search', jam(-3), { benar: 4, total: 5 }), akt('tebak_langkah', 'linear-search', jam(-2), { benar: 3, total: 3 })];
  let { ringkasan: r } = hitung(awal);
  assert.equal(r.algoritma[0].status, 'belajar');
  assert.equal(r.algoritma[0].tebakLangkah.akurasiTerbaik, 0, 'sesi 3 soal tidak dihitung');

  const lanjut = akt('tebak_langkah', 'linear-search', jam(-1), { benar: 4, total: 5 });
  const hasil = hitung([...awal, lanjut]);
  r = hasil.ringkasan;
  assert.equal(r.algoritma[0].status, 'dikuasai');
  assert.equal(r.algoritma[0].persen, 60, 'materi dan visualisasi belum: hanya tebak, kuis, dan dikuasai (3 dari 5 tahap)');
  assert.equal(hasil.dikuasaiOleh['linear-search'], lanjut.clientId);
  assert.equal(r.jumlahDikuasai, 1);
  assert.equal(r.rekomendasi.slug, 'binary-search');
});

test('level, sisa poin, dan persen menuju level berikutnya', () => {
  assert.deepEqual(hitungLevel(0), { level: 1, nama: 'Pemula', poinMinimal: 0, poinLevelBerikutnya: 100, sisaPoin: 100, persen: 0 });
  assert.deepEqual(hitungLevel(120), { level: 2, nama: 'Penjelajah', poinMinimal: 100, poinLevelBerikutnya: 200, sisaPoin: 80, persen: 20 });
  assert.equal(hitungLevel(10000).level, 5);
  assert.equal(hitungLevel(10000).persen, 100);
});

test('streak dihitung menurut hari WIB dan tetap berlaku jika kemarin masih berlatih', () => {
  const daftar = [
    akt('materi_selesai', 'linear-search', hari(-3)),
    akt('materi_selesai', 'binary-search', hari(-2)),
    akt('materi_selesai', 'bubble-sort', hari(-1)),
  ];
  assert.deepEqual(hitung(daftar).ringkasan.streak, { jumlah: 3, aktifHariIni: false });
  assert.deepEqual(hitung([...daftar, akt('materi_selesai', 'selection-sort', jam(0))]).ringkasan.streak, { jumlah: 4, aktifHariIni: true });
  // Dua hari tanpa latihan memutus streak.
  assert.equal(hitung(daftar, SEKARANG + 2 * 24 * 60 * 60 * 1000).ringkasan.streak.jumlah, 0);
  // 23.30 WIB dan 00.30 WIB keesokan harinya adalah dua hari berbeda.
  const malam = Date.parse('2026-10-25T16:30:00Z');
  const dua = hitung(
    [akt('materi_selesai', 'linear-search', new Date(malam).toISOString()), akt('materi_selesai', 'binary-search', new Date(malam + 3600000).toISOString())],
    malam + 3600000,
  );
  assert.equal(dua.ringkasan.streak.jumlah, 2);
  assert.ok(hitung(daftar).ringkasan.lencana.find((l) => l.kode === 'rajin-berlatih').diperoleh);
});

test('target mingguan menghitung algoritma yang dipelajari sejak Senin', () => {
  const { ringkasan: r } = hitung([
    akt('materi_selesai', 'linear-search', hari(-1)), // Minggu, pekan lalu
    akt('materi_selesai', 'binary-search', jam(-1)), // Senin
    akt('kuis', 'bubble-sort', jam(-0.5), { benar: 2, total: 5 }),
  ]);
  assert.deepEqual(r.targetMingguan, { selesai: 2, target: 4 });
});

test('urutan pengiriman tidak memengaruhi hasil karena dihitung berdasarkan waktu', () => {
  const daftar = [
    akt('kuis', 'bubble-sort', jam(-3), { benar: 2, total: 5 }),
    akt('kuis', 'bubble-sort', jam(-2), { benar: 4, total: 5 }),
    akt('tebak_langkah', 'bubble-sort', jam(-1), { benar: 5, total: 5 }),
  ];
  assert.deepEqual(hitung(daftar).ringkasan, hitung([...daftar].reverse()).ringkasan);
});

test('lencana baru, peristiwa naik level, dan akurasi gabungan', () => {
  const sebelum = hitung([]).ringkasan;
  const { ringkasan: sesudah } = hitung([
    akt('tebak_langkah', 'bubble-sort', jam(-2), { benar: 5, total: 5 }),
    akt('kuis', 'bubble-sort', jam(-1), { benar: 5, total: 5 }),
  ]);
  assert.deepEqual(lencanaBaru(sebelum, sesudah).map((l) => l.kode), ['langkah-pertama', 'mata-elang', 'nilai-sempurna']);
  assert.equal(sesudah.poin, 110);
  assert.deepEqual(sesudah.peristiwa.find((p) => p.jenis === 'level'), { jenis: 'level', level: 2, nama: 'Penjelajah', waktu: jam(-1) });
  assert.equal(sesudah.akurasi, 100);
  assert.equal(sesudah.latihanSelesai, 2);
});

test('aktivitas untuk algoritma yang tidak dikenal diabaikan', () => {
  const { ringkasan: r } = hitung([akt('materi_selesai', 'quick-sort', jam(-1))]);
  assert.equal(r.poin, 0);
});
