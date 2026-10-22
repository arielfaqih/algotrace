// Memeriksa konten: struktur soal, kelengkapan lencana, dan kebenaran kunci jawaban.
// Kunci soal tracing dicocokkan dengan hasil mesin tracing, jadi salah ketik
// di kunci jawaban akan langsung ketahuan.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import daftarAlgoritma from '../src/data/algoritma/index.js';
import soalTes from '../src/data/tes-evaluasi.js';
import daftarLencana from '../src/data/lencana.js';
import { PERNYATAAN_SUS } from '../src/data/sus.js';
import { DAFTAR_ALGORITMA, buatTrace } from '../src/trace/index.js';
import { SYARAT_LENCANA } from '../src/services/gamifikasi.js';

const semuaSoal = [...daftarAlgoritma.flatMap((a) => a.kuis), ...soalTes];
const cariSoal = (id) => semuaSoal.find((s) => s.id === id);
const jawaban = (id) => cariSoal(id).pilihan[cariSoal(id).kunci];
const teks = (data) => `[${data.join(', ')}]`;

/** Isi data setelah k putaran pertama (dari langkah 'putaran_selesai' atau 'tukar'/'tetap_posisi'). */
function setelahPutaran(slug, data, k) {
  const akhirPutaran = slug === 'bubble-sort' ? ['putaran_selesai'] : ['tukar', 'tetap_posisi'];
  return buatTrace(slug, { data }).langkah.filter((l) => akhirPutaran.includes(l.aksi))[k - 1].data;
}

function penukaranPutaranPertama(data) {
  const langkah = buatTrace('bubble-sort', { data }).langkah;
  const akhir = langkah.findIndex((l) => l.aksi === 'putaran_selesai');
  return langkah.slice(0, akhir).filter((l) => l.aksi === 'tukar').length;
}

test('setiap algoritma punya konten dan modul trace', () => {
  assert.deepEqual(daftarAlgoritma.map((a) => a.slug).sort(), Object.keys(DAFTAR_ALGORITMA).sort());
  for (const a of daftarAlgoritma) {
    assert.ok(a.materi.length >= 3, `${a.slug} butuh materi`);
    assert.ok(a.kuis.length >= 3, `${a.slug} butuh kuis`);
    // Contoh di materi harus bisa dijalankan mesin tracing.
    assert.doesNotThrow(() => buatTrace(a.slug, a.contoh));
  }
});

test('ID soal unik dan kunci berada dalam rentang pilihan', () => {
  assert.equal(new Set(semuaSoal.map((s) => s.id)).size, semuaSoal.length);
  for (const s of semuaSoal) {
    assert.ok(s.pilihan.length >= 2 && s.kunci >= 0 && s.kunci < s.pilihan.length, s.id);
    assert.equal(new Set(s.pilihan).size, s.pilihan.length, `pilihan ganda di ${s.id}`);
  }
  for (const s of soalTes) assert.ok(DAFTAR_ALGORITMA[s.algoritma], `algoritma ${s.algoritma} di ${s.id}`);
});

test('setiap lencana punya syarat perolehan', () => {
  for (const l of daftarLencana) assert.ok(SYARAT_LENCANA[l.kode], `syarat lencana ${l.kode} belum dibuat`);
  assert.equal(PERNYATAAN_SUS.length, 10);
});

test('kunci soal linear search sesuai mesin tracing', () => {
  const ls = buatTrace('linear-search', { data: [12, 7, 19, 4, 15], target: 4 });
  assert.equal(jawaban('ls-2'), `Indeks ${ls.hasil.indeks}`);
  assert.equal(jawaban('ls-3'), String(ls.hasil.jumlahPerbandingan));
  assert.equal(buatTrace('linear-search', { data: [8, 3, 5, 1], target: 9 }).hasil.indeks, -1);
  assert.match(jawaban('ls-4'), /−1/);
  assert.equal(jawaban('t-01'), String(buatTrace('linear-search', { data: [15, 8, 23, 4, 42], target: 23 }).hasil.jumlahPerbandingan));
  assert.equal(buatTrace('linear-search', { data: [6, 9, 2, 7], target: 5 }).hasil.indeks, -1);
  assert.match(jawaban('t-02'), /semua data/);
});

test('kunci soal binary search sesuai mesin tracing', () => {
  const bs = buatTrace('binary-search', { data: [3, 8, 11, 15, 20, 27, 31], target: 27 });
  const tengah = bs.langkah.filter((l) => l.aksi === 'tengah');
  assert.equal(jawaban('bs-2'), `Indeks ${tengah[0].sorot.tengah}`);
  assert.equal(bs.langkah.find((l) => l.aksi === 'geser_kanan').variabel.low, 4);
  assert.equal(jawaban('bs-3'), 'low = mid + 1');
  assert.equal(jawaban('bs-4'), `Indeks ${tengah[1].sorot.tengah}`);
  assert.equal(bs.hasil.indeks, 5);

  const t = buatTrace('binary-search', { data: [4, 9, 13, 18, 25, 31, 40, 47, 52], target: 13 });
  assert.equal(jawaban('t-03'), `Indeks ${t.langkah.find((l) => l.aksi === 'tengah').sorot.tengah}`);
  const geser = t.langkah.find((l) => l.aksi.startsWith('geser'));
  assert.equal(jawaban('t-04'), `low = ${geser.variabel.low}, high = ${geser.variabel.high}`);
});

test('kunci soal bubble sort sesuai mesin tracing', () => {
  assert.equal(jawaban('bb-2'), teks(setelahPutaran('bubble-sort', [6, 2, 9, 1], 1)));
  assert.equal(jawaban('bb-4'), String(buatTrace('bubble-sort', { data: [5, 4, 3, 2, 1] }).hasil.jumlahPerbandingan));
  assert.equal(jawaban('bb-5'), String(penukaranPutaranPertama([4, 3, 2, 1])));
  assert.equal(jawaban('t-06'), teks(setelahPutaran('bubble-sort', [3, 7, 5, 2], 1)));
  assert.equal(jawaban('t-07'), String(penukaranPutaranPertama([3, 7, 5, 2])));
});

test('kunci soal selection sort sesuai mesin tracing', () => {
  const data = [29, 10, 14, 37, 13];
  assert.equal(jawaban('ss-2'), String(setelahPutaran('selection-sort', data, 1)[0]));
  assert.equal(jawaban('ss-3'), teks(setelahPutaran('selection-sort', data, 1)));
  assert.equal(jawaban('ss-4'), teks(setelahPutaran('selection-sort', data, 2)));
  assert.equal(jawaban('t-08'), String(setelahPutaran('selection-sort', [17, 41, 5, 8, 22], 1)[0]));
  assert.equal(jawaban('t-09'), teks(setelahPutaran('selection-sort', [17, 41, 5, 8, 22], 2)));
});

test('contoh pada materi sesuai mesin tracing', () => {
  const isiMateri = (slug) => daftarAlgoritma.find((a) => a.slug === slug).materi.map((m) => m.isi).join(' ');
  assert.match(isiMateri('linear-search'), /indeks 3 setelah 4 kali perbandingan/);
  assert.equal(buatTrace('linear-search', { data: [7, 3, 9, 4, 6], target: 4 }).hasil.jumlahPerbandingan, 4);

  const bs = buatTrace('binary-search', { data: [2, 5, 8, 12, 16, 23, 38], target: 23 });
  assert.equal(bs.hasil.indeks, 5);
  assert.equal(bs.hasil.jumlahPerbandingan, 2);

  assert.match(isiMateri('bubble-sort'), new RegExp(teks(setelahPutaran('bubble-sort', [5, 1, 4, 2, 8], 1)).replace(/[[\]]/g, '\\$&')));
  for (let k = 1; k <= 3; k++) {
    const hasil = teks(setelahPutaran('selection-sort', [64, 25, 12, 22, 11], k)).replace(/[[\]]/g, '\\$&');
    assert.match(isiMateri('selection-sort'), new RegExp(hasil));
  }
});
