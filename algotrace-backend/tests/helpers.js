// Alat bantu pengujian: menyalakan server di port acak dengan database di memori.
import './setup-env.js';
import { randomUUID } from 'node:crypto';
import { siapkanDatabase } from '../src/db/sinkron-konten.js';
import { buatApp } from '../src/app.js';

export async function mulaiServer() {
  siapkanDatabase();
  const server = await new Promise((selesai) => {
    const s = buatApp().listen(0, '127.0.0.1', () => selesai(s));
  });
  const dasar = `http://127.0.0.1:${server.address().port}/api`;

  async function api(metode, jalur, { token, body } = {}) {
    const res = await fetch(dasar + jalur, {
      method: metode,
      headers: {
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
    const teks = await res.text();
    return { status: res.status, body: teks ? JSON.parse(teks) : null };
  }

  let nomor = 0;
  /** Membuat akun baru dan mengembalikan { token, pengguna }. */
  async function akunBaru(peran = 'siswa', tambahan = {}) {
    nomor += 1;
    const res = await api('POST', '/auth/daftar', {
      body: {
        nama: `${peran} ${nomor}`,
        email: `${peran}${nomor}-${randomUUID().slice(0, 6)}@tes.id`,
        kataSandi: 'rahasia123',
        peran,
        ...(peran === 'guru' ? { kodeGuru: 'GURU-TES' } : {}),
        ...tambahan,
      },
    });
    if (res.status !== 201) throw new Error(`Gagal membuat akun: ${JSON.stringify(res.body)}`);
    return res.body.data;
  }

  return { dasar, api, akunBaru, tutup: () => new Promise((selesai) => server.close(selesai)) };
}

export const idBaru = () => randomUUID();
