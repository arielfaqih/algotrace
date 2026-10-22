// Pengujian pendaftaran, login, dan perlindungan endpoint.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mulaiServer } from './helpers.js';

let s;
before(async () => {
  s = await mulaiServer();
});
after(() => s.tutup());

test('daftar siswa berhasil dan mengembalikan token', async () => {
  const res = await s.api('POST', '/auth/daftar', {
    body: { nama: 'Dewi', email: '  Dewi@Contoh.ID ', kataSandi: 'rahasia123' },
  });
  assert.equal(res.status, 201);
  assert.ok(res.body.data.token);
  assert.equal(res.body.data.pengguna.email, 'dewi@contoh.id');
  assert.equal(res.body.data.pengguna.peran, 'siswa');
  assert.equal(res.body.data.pengguna.kata_sandi_hash, undefined);
});

test('email yang sama tidak bisa didaftarkan dua kali', async () => {
  const body = { nama: 'Eka', email: 'eka@contoh.id', kataSandi: 'rahasia123' };
  assert.equal((await s.api('POST', '/auth/daftar', { body })).status, 201);
  const res = await s.api('POST', '/auth/daftar', { body });
  assert.equal(res.status, 409);
  assert.equal(res.body.error.kode, 'EMAIL_TERDAFTAR');
});

test('data pendaftaran yang salah ditolak dengan detail per kolom', async () => {
  const res = await s.api('POST', '/auth/daftar', { body: { nama: 'F', email: 'bukan-email', kataSandi: '123' } });
  assert.equal(res.status, 400);
  assert.equal(res.body.error.kode, 'VALIDASI_GAGAL');
  const kolom = res.body.error.detail.map((d) => d.kolom);
  assert.deepEqual(kolom.sort(), ['email', 'kataSandi', 'nama']);
});

test('pendaftaran guru membutuhkan kode guru yang benar', async () => {
  const body = { nama: 'Pak Guru', email: 'guru@contoh.id', kataSandi: 'rahasia123', peran: 'guru' };
  assert.equal((await s.api('POST', '/auth/daftar', { body: { ...body, kodeGuru: 'SALAH' } })).status, 403);
  const res = await s.api('POST', '/auth/daftar', { body: { ...body, kodeGuru: 'GURU-TES' } });
  assert.equal(res.status, 201);
  assert.equal(res.body.data.pengguna.peran, 'guru');
});

test('login berhasil dengan kata sandi benar dan gagal jika salah', async () => {
  await s.api('POST', '/auth/daftar', { body: { nama: 'Gita', email: 'gita@contoh.id', kataSandi: 'rahasia123' } });
  const salah = await s.api('POST', '/auth/masuk', { body: { email: 'gita@contoh.id', kataSandi: 'salah12345' } });
  assert.equal(salah.status, 401);
  assert.equal(salah.body.error.kode, 'LOGIN_GAGAL');
  const tidakAda = await s.api('POST', '/auth/masuk', { body: { email: 'tidakada@contoh.id', kataSandi: 'rahasia123' } });
  assert.equal(tidakAda.body.error.pesan, salah.body.error.pesan, 'pesan harus sama agar email tidak bisa ditebak');

  const benar = await s.api('POST', '/auth/masuk', { body: { email: 'GITA@contoh.id', kataSandi: 'rahasia123' } });
  assert.equal(benar.status, 200);
  const saya = await s.api('GET', '/auth/saya', { token: benar.body.data.token });
  assert.equal(saya.body.data.nama, 'Gita');
});

test('endpoint yang butuh login menolak token kosong atau palsu', async () => {
  assert.equal((await s.api('GET', '/progres')).body.error.kode, 'BELUM_LOGIN');
  const palsu = await s.api('GET', '/progres', { token: 'token.palsu.sekali' });
  assert.equal(palsu.status, 401);
  assert.equal(palsu.body.error.kode, 'TOKEN_TIDAK_VALID');
});

test('rute yang tidak ada dan JSON rusak dijawab dengan format kesalahan yang sama', async () => {
  const res = await s.api('GET', '/tidak-ada');
  assert.equal(res.status, 404);
  assert.equal(res.body.error.kode, 'RUTE_TIDAK_ADA');

  const rusak = await fetch(`${s.dasar}/auth/masuk`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{"email": rusak',
  });
  assert.equal(rusak.status, 400);
  assert.equal((await rusak.json()).error.kode, 'JSON_TIDAK_VALID');
});
