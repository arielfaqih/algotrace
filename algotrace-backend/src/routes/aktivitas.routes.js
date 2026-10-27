// /api/aktivitas — mengirim aktivitas belajar (langsung atau sinkronisasi offline) dan melihat riwayat.
import { Router } from 'express';
import { z } from 'zod';
import { validasi } from '../middleware/validasi.js';
import { wajibLogin } from '../middleware/auth.js';
import { catatAktivitas, riwayatAktivitas } from '../services/aktivitas.js';
import { BATAS } from '../shared/trace/index.js';

const router = Router();
router.use(wajibLogin);

const dasar = {
  clientId: z.string().trim().min(8).max(64),
  algoritma: z.string().trim().min(1).max(40),
  dilakukanPada: z.iso.datetime({ offset: true }).optional(),
  durasiDetik: z.number().int().min(0).max(4 * 60 * 60).optional(),
};

const skemaAktivitas = z.discriminatedUnion('jenis', [
  z.object({ ...dasar, jenis: z.literal('materi_selesai') }),
  z.object({ ...dasar, jenis: z.literal('visualisasi_selesai') }),
  z
    .object({
      ...dasar,
      jenis: z.literal('tebak_langkah'),
      benar: z.number().int().min(0),
      total: z.number().int().min(1).max(BATAS.maksSoal),
    })
    .refine((a) => a.benar <= a.total, { error: 'benar tidak boleh lebih besar dari total.', path: ['benar'] }),
  z.object({
    ...dasar,
    jenis: z.literal('kuis'),
    jawaban: z
      .array(z.object({ soalId: z.string().min(1).max(40), pilihan: z.number().int().min(0).max(9) }))
      .min(1)
      .max(30),
  }),
]);

const skemaKirim = z.object({
  aktivitas: z.array(skemaAktivitas).min(1).max(50),
});

router.post('/', validasi({ body: skemaKirim }), (req, res) => {
  res.json({ data: catatAktivitas(req.pengguna.id, req.valid.body.aktivitas) });
});

// Batas sampai 1000 agar aplikasi bisa memulihkan seluruh riwayat di HP baru.
router.get('/', validasi({ query: z.object({ batas: z.coerce.number().int().min(1).max(1000).default(50) }) }), (req, res) => {
  res.json({ data: riwayatAktivitas(req.pengguna.id, req.valid.query.batas) });
});

export default router;
