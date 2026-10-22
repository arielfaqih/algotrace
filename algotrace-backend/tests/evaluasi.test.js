// Pengujian pre-test, post-test, N-gain, SUS, dan rekap evaluasi untuk guru.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mulaiServer } from './helpers.js';
import soalTes from '../src/data/tes-evaluasi.js';
import { hitungSkorSus, kategoriSus, hitungNGain, kategoriNGain } from '../src/services/evaluasi.js';

let s;
before(async () => {
  s = await mulaiServer();
});
after(() => s.tutup());

/** Jawaban tes dengan `benar` soal pertama dijawab benar. */
const jawabTes = (benar) =>
  soalTes.map((q, i) => ({ soalId: q.id, pilihan: i < benar ? q.kunci : (q.kunci + 1) % q.pilihan.length }));

test('perhitungan SUS dan N-gain sesuai rumus', () => {
  assert.equal(hitungSkorSus([3, 3, 3, 3, 3, 3, 3, 3, 3, 3]), 50);
  assert.equal(hitungSkorSus([5, 1, 5, 1, 5, 1, 5, 1, 5, 1]), 100);
  assert.equal(hitungSkorSus([1, 5, 1, 5, 1, 5, 1, 5, 1, 5]), 0);
  assert.equal(kategoriSus(85), 'Dapat diterima');
  assert.equal(kategoriSus(60), 'Marginal');
  assert.equal(kategoriSus(40), 'Tidak dapat diterima');

  assert.equal(hitungNGain(40, 70), 0.5);
  assert.equal(hitungNGain(100, 100), null);
  assert.equal(hitungNGain(50, null), null);
  assert.equal(kategoriNGain(0.75), 'tinggi');
  assert.equal(kategoriNGain(0.5), 'sedang');
  assert.equal(kategoriNGain(-0.2), 'rendah');
});

test('soal tes dikirim tanpa kunci jawaban', async () => {
  const { token } = await s.akunBaru();
  const res = await s.api('GET', '/evaluasi/tes', { token });
  assert.equal(res.body.data.soal.length, soalTes.length);
  assert.ok(res.body.data.soal.every((q) => q.kunci === undefined && q.pembahasan === undefined));
  assert.equal(res.body.data.sudahPretest, false);
});

test('alur pretest lalu posttest menghasilkan N-gain dan pembahasan', async () => {
  const { token } = await s.akunBaru();
  const dini = await s.api('POST', '/evaluasi/tes/posttest', { token, body: { jawaban: jawabTes(10) } });
  assert.equal(dini.body.error.kode, 'PRETEST_BELUM_DIKERJAKAN');

  const pre = await s.api('POST', '/evaluasi/tes/pretest', { token, body: { jawaban: jawabTes(4) } });
  assert.equal(pre.status, 201);
  assert.equal(pre.body.data.skor, 40);
  assert.equal(pre.body.data.pembahasan, undefined, 'pembahasan tidak boleh muncul setelah pretest');

  const ulang = await s.api('POST', '/evaluasi/tes/pretest', { token, body: { jawaban: jawabTes(10) } });
  assert.equal(ulang.body.error.kode, 'TES_SUDAH_DIKERJAKAN');

  const post = await s.api('POST', '/evaluasi/tes/posttest', { token, body: { jawaban: jawabTes(7) } });
  assert.equal(post.body.data.skor, 70);
  assert.deepEqual(post.body.data.nGain, { nilai: 0.5, kategori: 'sedang' });
  assert.equal(post.body.data.pembahasan.length, soalTes.length);

  const saya = await s.api('GET', '/evaluasi/saya', { token });
  assert.equal(saya.body.data.pretest.skor, 40);
  assert.equal(saya.body.data.posttest.skor, 70);
});

test('kuesioner SUS hanya diisi sekali dan harus lengkap', async () => {
  const { token } = await s.akunBaru();
  const pernyataan = await s.api('GET', '/evaluasi/sus', { token });
  assert.equal(pernyataan.body.data.pernyataan.length, 10);

  assert.equal((await s.api('POST', '/evaluasi/sus', { token, body: { jawaban: [5, 1, 5] } })).status, 400);
  assert.equal((await s.api('POST', '/evaluasi/sus', { token, body: { jawaban: [6, 1, 5, 1, 5, 1, 5, 1, 5, 1] } })).status, 400);
  const res = await s.api('POST', '/evaluasi/sus', { token, body: { jawaban: [4, 2, 4, 2, 4, 2, 4, 2, 4, 2] } });
  assert.deepEqual(res.body.data, { skor: 75, kategori: 'Dapat diterima' });
  assert.equal((await s.api('POST', '/evaluasi/sus', { token, body: { jawaban: [4, 2, 4, 2, 4, 2, 4, 2, 4, 2] } })).status, 409);
});

test('guru mendapat rekap evaluasi kelasnya, termasuk analisis per soal', async () => {
  const guru = await s.akunBaru('guru');
  const kelas = (await s.api('POST', '/kelas', { token: guru.token, body: { nama: 'Uji Coba' } })).body.data;
  const [a, b] = [await s.akunBaru(), await s.akunBaru()];
  for (const x of [a, b]) await s.api('POST', '/kelas/gabung', { token: x.token, body: { kode: kelas.kode } });

  await s.api('POST', '/evaluasi/tes/pretest', { token: a.token, body: { jawaban: jawabTes(2) } });
  await s.api('POST', '/evaluasi/tes/posttest', { token: a.token, body: { jawaban: jawabTes(8) } });
  await s.api('POST', '/evaluasi/tes/pretest', { token: b.token, body: { jawaban: jawabTes(6) } });
  await s.api('POST', '/evaluasi/tes/posttest', { token: b.token, body: { jawaban: jawabTes(8) } });
  await s.api('POST', '/evaluasi/sus', { token: a.token, body: { jawaban: [5, 1, 5, 1, 5, 1, 5, 1, 5, 1] } });
  await s.api('POST', '/evaluasi/sus', { token: b.token, body: { jawaban: [3, 3, 3, 3, 3, 3, 3, 3, 3, 3] } });

  const res = await s.api('GET', `/evaluasi/ringkasan?kelasId=${kelas.id}`, { token: guru.token });
  const r = res.body.data;
  assert.equal(r.jumlahSiswa, 2);
  assert.equal(r.pretest.rataRata, 40);
  assert.equal(r.posttest.rataRata, 80);
  // N-gain: A = (80−20)/80 = 0,75 ; B = (80−60)/40 = 0,5 ; rata-rata 0,625
  assert.equal(r.nGain.rataRata, 0.63);
  assert.deepEqual(r.nGain.sebaran, { tinggi: 1, sedang: 1, rendah: 0 });
  assert.equal(r.sus.rataRata, 75);
  const soalPertama = r.perSoal.find((p) => p.soalId === soalTes[0].id);
  assert.deepEqual([soalPertama.persenBenarPretest, soalPertama.persenBenarPosttest], [100, 100]);
  const soalKetujuh = r.perSoal.find((p) => p.soalId === soalTes[6].id);
  assert.deepEqual([soalKetujuh.persenBenarPretest, soalKetujuh.persenBenarPosttest], [0, 100]);

  const siswa = await s.akunBaru();
  assert.equal((await s.api('GET', '/evaluasi/ringkasan', { token: siswa.token })).status, 403);
  const guruLain = await s.akunBaru('guru');
  assert.equal((await s.api('GET', `/evaluasi/ringkasan?kelasId=${kelas.id}`, { token: guruLain.token })).status, 403);
});
