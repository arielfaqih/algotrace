// Pengujian pencatatan aktivitas, poin, penguasaan, dan lencana.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mulaiServer, idBaru } from './helpers.js';
import { POIN } from '../src/config/gamifikasi.js';

let s;
let kuisLinear;
before(async () => {
  s = await mulaiServer();
  kuisLinear = (await s.api('GET', '/algoritma/linear-search/kuis')).body.data;
});
after(() => s.tutup());

const kirim = (token, aktivitas) => s.api('POST', '/aktivitas', { token, body: { aktivitas } });
const hariLalu = (n) => new Date(Date.now() - n * 24 * 60 * 60 * 1000).toISOString();

/** Jawaban kuis linear search dengan `benar` soal pertama dijawab benar. */
const jawabKuis = (benar) =>
  kuisLinear.map((q, i) => ({ soalId: q.id, pilihan: i < benar ? q.kunci : (q.kunci + 1) % q.pilihan.length }));

test('poin materi hanya diberikan sekali per algoritma', async () => {
  const { token } = await s.akunBaru();
  const a = await kirim(token, [{ clientId: idBaru(), jenis: 'materi_selesai', algoritma: 'linear-search' }]);
  assert.equal(a.status, 200);
  assert.equal(a.body.data.hasil[0].poin, POIN.materiSelesai);
  assert.deepEqual(a.body.data.lencanaBaru.map((l) => l.kode), ['langkah-pertama']);

  const b = await kirim(token, [{ clientId: idBaru(), jenis: 'materi_selesai', algoritma: 'linear-search' }]);
  assert.equal(b.body.data.hasil[0].poin, 0);
  assert.equal(b.body.data.ringkasan.poin, POIN.materiSelesai);
});

test('aktivitas dengan clientId yang sama hanya dicatat sekali (aman untuk sinkronisasi ulang)', async () => {
  const { token } = await s.akunBaru();
  const aktivitas = { clientId: idBaru(), jenis: 'visualisasi_selesai', algoritma: 'bubble-sort' };
  await kirim(token, [aktivitas]);
  const ulang = await kirim(token, [aktivitas, aktivitas]);
  assert.deepEqual(ulang.body.data.hasil.map((h) => h.status), ['duplikat', 'duplikat']);
  assert.equal((await s.api('GET', '/aktivitas', { token })).body.data.length, 1);
});

test('kuis dinilai ulang di server dan poin hanya dari kenaikan skor terbaik', async () => {
  const { token } = await s.akunBaru();
  const pertama = await kirim(token, [{ clientId: idBaru(), jenis: 'kuis', algoritma: 'linear-search', jawaban: jawabKuis(3) }]);
  assert.deepEqual(
    { benar: pertama.body.data.hasil[0].benar, skor: pertama.body.data.hasil[0].skor, poin: pertama.body.data.hasil[0].poin },
    { benar: 3, skor: 60, poin: 3 * POIN.kuisPerBenar },
  );

  const kedua = await kirim(token, [{ clientId: idBaru(), jenis: 'kuis', algoritma: 'linear-search', jawaban: jawabKuis(5) }]);
  assert.equal(kedua.body.data.hasil[0].poin, 2 * POIN.kuisPerBenar);
  assert.ok(kedua.body.data.lencanaBaru.some((l) => l.kode === 'nilai-sempurna'));

  const ketiga = await kirim(token, [{ clientId: idBaru(), jenis: 'kuis', algoritma: 'linear-search', jawaban: jawabKuis(5) }]);
  assert.equal(ketiga.body.data.hasil[0].poin, 0);

  // Menjawab sebagian soal saja: soal yang tidak dijawab dihitung salah.
  const sebagian = await kirim(token, [
    { clientId: idBaru(), jenis: 'kuis', algoritma: 'linear-search', jawaban: [{ soalId: kuisLinear[0].id, pilihan: kuisLinear[0].kunci }] },
  ]);
  assert.equal(sebagian.body.data.hasil[0].skor, 20);
});

test('poin Tebak Langkah dibatasi per algoritma per hari', async () => {
  const { token } = await s.akunBaru();
  const sesi = (waktu) => ({ clientId: idBaru(), jenis: 'tebak_langkah', algoritma: 'bubble-sort', benar: 15, total: 15, dilakukanPada: waktu });
  const poinSesi = 15 * POIN.tebakPerBenar + POIN.tebakBonusSempurna;

  const res = await kirim(token, [sesi(), sesi(), sesi(), sesi(hariLalu(2))]);
  assert.deepEqual(
    res.body.data.hasil.map((h) => h.poin),
    [poinSesi, POIN.tebakBatasHarian - poinSesi, 0, poinSesi],
  );
  assert.ok(res.body.data.lencanaBaru.some((l) => l.kode === 'mata-elang'));
});

test('algoritma dikuasai setelah kuis dan Tebak Langkah mencapai ambang', async () => {
  const { token } = await s.akunBaru();
  // Sesi dengan kurang dari 5 soal tidak dihitung untuk penguasaan.
  await kirim(token, [
    { clientId: idBaru(), jenis: 'kuis', algoritma: 'linear-search', jawaban: jawabKuis(4) },
    { clientId: idBaru(), jenis: 'tebak_langkah', algoritma: 'linear-search', benar: 4, total: 4 },
  ]);
  let progres = (await s.api('GET', '/progres', { token })).body.data.algoritma[0];
  assert.equal(progres.status, 'belajar');
  assert.equal(progres.tebakLangkah.akurasiTerbaik, 0);

  const res = await kirim(token, [{ clientId: idBaru(), jenis: 'tebak_langkah', algoritma: 'linear-search', benar: 7, total: 8 }]);
  assert.equal(res.body.data.hasil[0].algoritmaDikuasai, true);
  progres = res.body.data.ringkasan.algoritma[0];
  assert.equal(progres.status, 'dikuasai');
  assert.equal(progres.kuis.skorTerbaik, 80);
  assert.equal(progres.tebakLangkah.akurasiTerbaik, 88);
  assert.equal(res.body.data.ringkasan.jumlahDikuasai, 1);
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
  const benarLebihBesar = await kirim(token, [{ clientId: idBaru(), jenis: 'tebak_langkah', algoritma: 'bubble-sort', benar: 9, total: 8 }]);
  assert.equal(benarLebihBesar.status, 400);
  const jenisAsing = await kirim(token, [{ clientId: idBaru(), jenis: 'main_game', algoritma: 'bubble-sort' }]);
  assert.equal(jenisAsing.status, 400);
  const kosong = await kirim(token, []);
  assert.equal(kosong.status, 400);
});

test('waktu aktivitas di masa depan disamakan dengan waktu server', async () => {
  const { token } = await s.akunBaru();
  const besok = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
  await kirim(token, [{ clientId: idBaru(), jenis: 'materi_selesai', algoritma: 'binary-search', dilakukanPada: besok }]);
  const [riwayat] = (await s.api('GET', '/aktivitas', { token })).body.data;
  assert.ok(Date.parse(riwayat.dilakukanPada) <= Date.now());
});

test('level naik sesuai jumlah poin', async () => {
  const { token } = await s.akunBaru();
  const awal = (await s.api('GET', '/progres', { token })).body.data;
  assert.equal(awal.poin, 0);
  assert.equal(awal.level.level, 1);
  assert.equal(awal.lencana.filter((l) => l.diperoleh).length, 0);

  const semua = ['linear-search', 'binary-search', 'bubble-sort', 'selection-sort'].flatMap((slug) => [
    { clientId: idBaru(), jenis: 'materi_selesai', algoritma: slug },
    { clientId: idBaru(), jenis: 'visualisasi_selesai', algoritma: slug },
    { clientId: idBaru(), jenis: 'tebak_langkah', algoritma: slug, benar: 10, total: 10 },
  ]);
  const res = await kirim(token, semua);
  const { poin, level } = res.body.data.ringkasan;
  assert.equal(poin, 4 * (POIN.materiSelesai + POIN.visualisasiSelesai + 10 * POIN.tebakPerBenar + POIN.tebakBonusSempurna));
  assert.equal(level.level, 2);
  assert.ok(res.body.data.lencanaBaru.some((l) => l.kode === 'pembaca-tekun'));
});
