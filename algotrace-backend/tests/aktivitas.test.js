// Pengujian API aktivitas dan progres.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mulaiServer, idBaru } from './helpers.js';
import { cariAlgoritma } from '../src/shared/konten/index.js';

let s;
const kuisLinear = cariAlgoritma('linear-search').kuis;
before(async () => {
  s = await mulaiServer();
});
after(() => s.tutup());

const kirim = (token, aktivitas) => s.api('POST', '/aktivitas', { token, body: { aktivitas } });
const hariLalu = (n) => new Date(Date.now() - n * 24 * 60 * 60 * 1000).toISOString();

/** Jawaban kuis linear search dengan `benar` soal pertama dijawab benar. */
const jawabKuis = (benar) =>
  kuisLinear.map((q, i) => ({ soalId: q.id, pilihan: i < benar ? q.kunci : (q.kunci + 1) % q.pilihan.length }));

test('aktivitas pertama memberi poin dan lencana', async () => {
  const { token } = await s.akunBaru();
  const res = await kirim(token, [
    { clientId: idBaru(), jenis: 'materi_selesai', algoritma: 'linear-search' },
    { clientId: idBaru(), jenis: 'tebak_langkah', algoritma: 'linear-search', benar: 5, total: 5, durasiDetik: 80 },
  ]);
  assert.equal(res.status, 200);
  assert.deepEqual(res.body.data.hasil.map((h) => h.poin), [10, 60]);
  assert.equal(res.body.data.poinDiperoleh, 70);
  assert.deepEqual(res.body.data.lencanaBaru.map((l) => l.kode), ['langkah-pertama', 'mata-elang']);
  assert.equal(res.body.data.ringkasan.poin, 70);
});

test('aktivitas dengan clientId yang sama hanya dicatat sekali (aman untuk sinkronisasi ulang)', async () => {
  const { token } = await s.akunBaru();
  const aktivitas = { clientId: idBaru(), jenis: 'visualisasi_selesai', algoritma: 'bubble-sort' };
  await kirim(token, [aktivitas]);
  const ulang = await kirim(token, [aktivitas, aktivitas]);
  assert.deepEqual(ulang.body.data.hasil.map((h) => h.status), ['duplikat', 'duplikat']);
  assert.equal(ulang.body.data.poinDiperoleh, 0);
  assert.equal((await s.api('GET', '/aktivitas', { token })).body.data.length, 1);
});

test('kuis dinilai ulang di server; soal yang tidak dijawab dihitung salah', async () => {
  const { token } = await s.akunBaru();
  const pertama = await kirim(token, [{ clientId: idBaru(), jenis: 'kuis', algoritma: 'linear-search', jawaban: jawabKuis(3) }]);
  const h = pertama.body.data.hasil[0];
  assert.deepEqual([h.benar, h.total, h.skor, h.poin], [3, 5, 60, 30]);

  const sebagian = await kirim(token, [
    { clientId: idBaru(), jenis: 'kuis', algoritma: 'linear-search', jawaban: [{ soalId: kuisLinear[0].id, pilihan: kuisLinear[0].kunci }] },
  ]);
  assert.equal(sebagian.body.data.hasil[0].skor, 20);
  assert.equal(sebagian.body.data.hasil[0].poin, 0);
});

test('algoritmaDikuasai ditandai pada aktivitas yang membuat algoritma dikuasai', async () => {
  const { token } = await s.akunBaru();
  await kirim(token, [{ clientId: idBaru(), jenis: 'kuis', algoritma: 'linear-search', jawaban: jawabKuis(4) }]);
  const res = await kirim(token, [{ clientId: idBaru(), jenis: 'tebak_langkah', algoritma: 'linear-search', benar: 7, total: 8 }]);
  assert.equal(res.body.data.hasil[0].algoritmaDikuasai, true);
  assert.equal(res.body.data.ringkasan.algoritma[0].status, 'dikuasai');
});

test('aktivitas offline yang dikirim belakangan dihitung pada harinya sendiri', async () => {
  const { token } = await s.akunBaru();
  await kirim(token, [{ clientId: idBaru(), jenis: 'materi_selesai', algoritma: 'linear-search' }]);
  const res = await kirim(token, [
    { clientId: idBaru(), jenis: 'materi_selesai', algoritma: 'binary-search', dilakukanPada: hariLalu(1) },
    { clientId: idBaru(), jenis: 'materi_selesai', algoritma: 'bubble-sort', dilakukanPada: hariLalu(2) },
  ]);
  assert.equal(res.body.data.ringkasan.streak.jumlah, 3);
  assert.ok(res.body.data.lencanaBaru.some((l) => l.kode === 'rajin-berlatih'));
});

test('aktivitas untuk algoritma yang tidak dikenal ditolak tanpa menggagalkan yang lain', async () => {
  const { token } = await s.akunBaru();
  const res = await kirim(token, [
    { clientId: idBaru(), jenis: 'materi_selesai', algoritma: 'quick-sort' },
    { clientId: idBaru(), jenis: 'materi_selesai', algoritma: 'selection-sort' },
  ]);
  assert.deepEqual(res.body.data.hasil.map((h) => h.status), ['ditolak', 'diterima']);
});

test('data aktivitas yang tidak masuk akal ditolak', async () => {
  const { token } = await s.akunBaru();
  assert.equal((await kirim(token, [{ clientId: idBaru(), jenis: 'tebak_langkah', algoritma: 'bubble-sort', benar: 9, total: 8 }])).status, 400);
  assert.equal((await kirim(token, [{ clientId: idBaru(), jenis: 'main_game', algoritma: 'bubble-sort' }])).status, 400);
  assert.equal((await kirim(token, [])).status, 400);
  assert.equal((await s.api('POST', '/aktivitas', { body: { aktivitas: [] } })).status, 401);
});

test('waktu aktivitas di masa depan disamakan dengan waktu server', async () => {
  const { token } = await s.akunBaru();
  const besok = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
  await kirim(token, [{ clientId: idBaru(), jenis: 'materi_selesai', algoritma: 'binary-search', dilakukanPada: besok }]);
  const [riwayat] = (await s.api('GET', '/aktivitas', { token })).body.data;
  assert.ok(Date.parse(riwayat.dilakukanPada) <= Date.now());
});

test('riwayat lengkap untuk memulihkan progres di HP lain', async () => {
  const { token } = await s.akunBaru();
  const ids = [idBaru(), idBaru()];
  await kirim(token, [
    { clientId: ids[0], jenis: 'materi_selesai', algoritma: 'bubble-sort', dilakukanPada: hariLalu(1) },
    { clientId: ids[1], jenis: 'tebak_langkah', algoritma: 'bubble-sort', benar: 3, total: 5, durasiDetik: 60 },
  ]);
  const res = await s.api('GET', '/aktivitas?batas=1000', { token });
  assert.deepEqual(res.body.data.map((a) => a.clientId), [ids[1], ids[0]], 'terbaru lebih dulu');
  assert.deepEqual(
    { ...res.body.data[0], dilakukanPada: undefined },
    { clientId: ids[1], jenis: 'tebak_langkah', algoritma: 'bubble-sort', benar: 3, total: 5, skor: 60, durasiDetik: 60, poin: 30, dilakukanPada: undefined },
  );
  assert.equal((await s.api('GET', '/aktivitas?batas=5000', { token })).status, 400);
});

test('GET /progres sama dengan ringkasan setelah aktivitas', async () => {
  const { token } = await s.akunBaru();
  const kiriman = await kirim(token, [{ clientId: idBaru(), jenis: 'materi_selesai', algoritma: 'selection-sort' }]);
  const progres = await s.api('GET', '/progres', { token });
  assert.deepEqual(progres.body.data.poin, kiriman.body.data.ringkasan.poin);
  assert.equal(progres.body.data.algoritma.find((a) => a.slug === 'selection-sort').status, 'belajar');
});
