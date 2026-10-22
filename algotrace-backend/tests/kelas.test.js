// Pengujian kelas, papan peringkat, dan pemantauan progres oleh guru.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mulaiServer, idBaru } from './helpers.js';

let s;
let guru;
let kelas;
before(async () => {
  s = await mulaiServer();
  guru = await s.akunBaru('guru');
  kelas = (await s.api('POST', '/kelas', { token: guru.token, body: { nama: 'X-2' } })).body.data;
});
after(() => s.tutup());

const gabung = (token, kode) => s.api('POST', '/kelas/gabung', { token, body: { kode } });
const materi = (token, slug) =>
  s.api('POST', '/aktivitas', { token, body: { aktivitas: [{ clientId: idBaru(), jenis: 'materi_selesai', algoritma: slug }] } });

test('guru membuat kelas dengan kode 6 karakter', () => {
  assert.match(kelas.kode, /^[A-Z0-9]{6}$/);
  assert.equal(kelas.jumlahSiswa, 0);
  assert.equal(kelas.guru.id, guru.pengguna.id);
});

test('siswa tidak bisa membuat kelas', async () => {
  const siswa = await s.akunBaru();
  const res = await s.api('POST', '/kelas', { token: siswa.token, body: { nama: 'Kelas Siswa' } });
  assert.equal(res.status, 403);
  assert.equal(res.body.error.kode, 'AKSES_DITOLAK');
});

test('siswa bergabung dengan kode (huruf kecil juga diterima) dan tidak bisa bergabung dua kali', async () => {
  const siswa = await s.akunBaru();
  const res = await gabung(siswa.token, kelas.kode.toLowerCase());
  assert.equal(res.status, 201);
  assert.equal(res.body.data.id, kelas.id);
  assert.equal((await gabung(siswa.token, kelas.kode)).body.error.kode, 'SUDAH_BERGABUNG');
  assert.equal((await gabung(siswa.token, 'ZZZZZZ')).status, 404);

  const daftar = await s.api('GET', '/kelas', { token: siswa.token });
  assert.deepEqual(daftar.body.data.map((k) => k.id), [kelas.id]);
});

test('papan peringkat urut berdasarkan poin dan poin sama mendapat peringkat sama', async () => {
  const g = await s.akunBaru('guru');
  const k = (await s.api('POST', '/kelas', { token: g.token, body: { nama: 'Peringkat' } })).body.data;
  const [a, b, c] = [await s.akunBaru(), await s.akunBaru(), await s.akunBaru()];
  for (const x of [a, b, c]) await gabung(x.token, k.kode);
  await materi(a.token, 'linear-search');
  await materi(a.token, 'binary-search');
  await materi(b.token, 'linear-search');
  await materi(c.token, 'bubble-sort');

  const res = await s.api('GET', `/kelas/${k.id}/peringkat`, { token: b.token });
  const peringkat = res.body.data.peringkat;
  assert.deepEqual(peringkat.map((p) => p.peringkat), [1, 2, 2]);
  assert.equal(peringkat[0].id, a.pengguna.id);
  assert.equal(peringkat.find((p) => p.saya).id, b.pengguna.id);

  const minggu = await s.api('GET', `/kelas/${k.id}/peringkat?periode=minggu`, { token: g.token });
  assert.equal(minggu.body.data.periode, 'minggu');
});

test('guru melihat progres siswa per algoritma; guru lain dan siswa tidak bisa', async () => {
  const siswa = await s.akunBaru();
  await gabung(siswa.token, kelas.kode);
  await materi(siswa.token, 'bubble-sort');

  const res = await s.api('GET', `/kelas/${kelas.id}/progres`, { token: guru.token });
  assert.equal(res.status, 200);
  const baris = res.body.data.siswa.find((x) => x.id === siswa.pengguna.id);
  assert.equal(baris.progres.find((p) => p.slug === 'bubble-sort').status, 'belajar');
  assert.equal(baris.progres.find((p) => p.slug === 'linear-search').status, 'belum');
  const rekapBubble = res.body.data.rekap.find((r) => r.slug === 'bubble-sort');
  assert.ok(rekapBubble.belajar >= 1);

  const guruLain = await s.akunBaru('guru');
  assert.equal((await s.api('GET', `/kelas/${kelas.id}/progres`, { token: guruLain.token })).status, 403);
  assert.equal((await s.api('GET', `/kelas/${kelas.id}/progres`, { token: siswa.token })).status, 403);
});

test('detail kelas hanya untuk guru pemilik dan anggota; email hanya terlihat oleh guru', async () => {
  const anggota = await s.akunBaru();
  await gabung(anggota.token, kelas.kode);
  const bukanAnggota = await s.akunBaru();

  const olehGuru = await s.api('GET', `/kelas/${kelas.id}`, { token: guru.token });
  assert.ok(olehGuru.body.data.anggota.every((a) => a.email));
  const olehSiswa = await s.api('GET', `/kelas/${kelas.id}`, { token: anggota.token });
  assert.ok(olehSiswa.body.data.anggota.every((a) => a.email === undefined));
  assert.equal((await s.api('GET', `/kelas/${kelas.id}`, { token: bukanAnggota.token })).status, 403);
  assert.equal((await s.api('GET', '/kelas/99999', { token: guru.token })).status, 404);
});

test('guru dapat mengeluarkan siswa dari kelas', async () => {
  const siswa = await s.akunBaru();
  await gabung(siswa.token, kelas.kode);
  const hapus = await s.api('DELETE', `/kelas/${kelas.id}/anggota/${siswa.pengguna.id}`, { token: guru.token });
  assert.equal(hapus.status, 204);
  assert.equal((await s.api('GET', `/kelas/${kelas.id}`, { token: siswa.token })).status, 403);
  assert.equal((await s.api('DELETE', `/kelas/${kelas.id}/anggota/${siswa.pengguna.id}`, { token: guru.token })).status, 404);
});
