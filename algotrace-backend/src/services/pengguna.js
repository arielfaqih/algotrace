// Pendaftaran, login, dan data pengguna.
import bcrypt from 'bcryptjs';
import { db } from '../db/index.js';
import { AppError } from '../utils/AppError.js';

const PUTARAN_HASH = 10;

export function ambilPengguna(id) {
  return db.prepare('SELECT * FROM pengguna WHERE id = ?').get(id);
}

export function cariPenggunaLewatEmail(email) {
  return db.prepare('SELECT * FROM pengguna WHERE email = ?').get(email);
}

/** Data pengguna yang aman dikirim ke aplikasi (tanpa hash kata sandi). */
export function formatPengguna(p) {
  return { id: p.id, nama: p.nama, email: p.email, dibuatPada: p.dibuat_pada };
}

export async function daftarkanPengguna({ nama, email, kataSandi }) {
  if (cariPenggunaLewatEmail(email)) {
    throw new AppError(409, 'EMAIL_TERDAFTAR', 'Email sudah terdaftar. Silakan masuk.');
  }
  const hash = await bcrypt.hash(kataSandi, PUTARAN_HASH);
  const { lastInsertRowid } = db
    .prepare('INSERT INTO pengguna (nama, email, kata_sandi_hash) VALUES (?, ?, ?)')
    .run(nama, email, hash);
  return ambilPengguna(Number(lastInsertRowid));
}

export async function verifikasiLogin(email, kataSandi) {
  const pengguna = cariPenggunaLewatEmail(email);
  // Pesan dibuat sama untuk email tidak terdaftar maupun kata sandi salah,
  // agar orang lain tidak bisa menebak email mana yang terdaftar.
  if (!pengguna || !(await bcrypt.compare(kataSandi, pengguna.kata_sandi_hash))) {
    throw new AppError(401, 'LOGIN_GAGAL', 'Email atau kata sandi salah.');
  }
  return pengguna;
}

export function ubahNama(id, nama) {
  db.prepare('UPDATE pengguna SET nama = ? WHERE id = ?').run(nama, id);
  return ambilPengguna(id);
}
