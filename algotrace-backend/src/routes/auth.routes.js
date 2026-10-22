// /api/auth — daftar, masuk, dan data akun sendiri.
import { Router } from 'express';
import { z } from 'zod';
import rateLimit from 'express-rate-limit';
import config from '../config/index.js';
import { validasi } from '../middleware/validasi.js';
import { wajibLogin, buatToken } from '../middleware/auth.js';
import { AppError } from '../utils/AppError.js';
import { daftarkanPengguna, verifikasiLogin, formatPengguna } from '../services/pengguna.js';

const router = Router();

// Membatasi percobaan login/daftar dari satu alamat IP (mencegah tebak kata sandi).
const batasPercobaan = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  skip: () => config.env === 'test',
  handler: (req, res) =>
    res.status(429).json({
      error: { kode: 'TERLALU_BANYAK_PERCOBAAN', pesan: 'Terlalu banyak percobaan. Coba lagi dalam 15 menit.' },
    }),
});

const email = z.string().trim().toLowerCase().pipe(z.email({ error: 'Format email tidak valid.' }));

const skemaDaftar = z.object({
  nama: z.string().trim().min(2, { error: 'Nama minimal 2 karakter.' }).max(80),
  email,
  kataSandi: z.string().min(8, { error: 'Kata sandi minimal 8 karakter.' }).max(72),
  peran: z.enum(['siswa', 'guru']).default('siswa'),
  sekolah: z.string().trim().max(120).optional(),
  kodeGuru: z.string().optional(),
});

const skemaMasuk = z.object({
  email,
  kataSandi: z.string().min(1, { error: 'Kata sandi wajib diisi.' }),
});

router.post('/daftar', batasPercobaan, validasi({ body: skemaDaftar }), async (req, res) => {
  const { kodeGuru, ...data } = req.valid.body;
  if (data.peran === 'guru' && config.kodeDaftarGuru && kodeGuru !== config.kodeDaftarGuru) {
    throw new AppError(403, 'KODE_GURU_SALAH', 'Kode pendaftaran guru tidak sesuai.');
  }
  const pengguna = await daftarkanPengguna(data);
  res.status(201).json({ data: { token: buatToken(pengguna), pengguna: formatPengguna(pengguna) } });
});

router.post('/masuk', batasPercobaan, validasi({ body: skemaMasuk }), async (req, res) => {
  const pengguna = await verifikasiLogin(req.valid.body.email, req.valid.body.kataSandi);
  res.json({ data: { token: buatToken(pengguna), pengguna: formatPengguna(pengguna) } });
});

router.get('/saya', wajibLogin, (req, res) => {
  res.json({ data: formatPengguna(req.pengguna) });
});

export default router;
