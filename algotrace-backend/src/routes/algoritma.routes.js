// /api/algoritma — materi, trace visualisasi, Tebak Langkah, dan kuis.
// Semua endpoint di sini publik (tidak perlu login) karena berisi konten belajar.
import { Router } from 'express';
import { z } from 'zod';
import { validasi } from '../middleware/validasi.js';
import { tidakDitemukan } from '../utils/AppError.js';
import { buatTrace, buatTebakLangkah, buatLatihanAcak, BATAS } from '../shared/trace/index.js';
import { ALGORITMA, cariAlgoritma, ringkasAlgoritma, detailAlgoritma } from '../services/konten.js';

const router = Router();

function ambilAlgoritma(slug) {
  const a = cariAlgoritma(slug);
  if (!a) throw tidakDitemukan(`Algoritma "${slug}"`);
  return a;
}

const paramSlug = z.object({ slug: z.string() });

// ?data=5,3,8,1 → [5, 3, 8, 1]
const queryData = z
  .string()
  .trim()
  .regex(/^-?\d+(\s*,\s*-?\d+)*$/, { error: 'Format data: angka dipisah koma, misalnya 5,3,8,1.' })
  .transform((teks) => teks.split(',').map(Number))
  .optional();

const skemaQueryTrace = z.object({
  data: queryData,
  target: z.coerce.number().int().optional(),
});

const skemaQueryTebak = skemaQueryTrace.extend({
  jumlah: z.coerce.number().int().min(1).max(BATAS.maksSoal).default(5),
  seed: z.coerce.number().int().min(0).max(2147483647).optional(),
  acak: z.enum(['ya', 'tidak']).default('tidak'),
});

/** Jika data/target tidak dikirim, pakai contoh dari materi. */
function inputDenganContoh(algoritma, query) {
  return {
    data: query.data ?? algoritma.contoh.data,
    target: query.target ?? (query.data ? undefined : algoritma.contoh.target),
  };
}

router.get('/', (req, res) => {
  res.json({ data: ALGORITMA.map(ringkasAlgoritma) });
});

router.get('/:slug', validasi({ params: paramSlug }), (req, res) => {
  res.json({ data: detailAlgoritma(ambilAlgoritma(req.valid.params.slug)) });
});

router.get('/:slug/trace', validasi({ params: paramSlug, query: skemaQueryTrace }), (req, res) => {
  const algoritma = ambilAlgoritma(req.valid.params.slug);
  res.json({ data: buatTrace(algoritma.slug, inputDenganContoh(algoritma, req.valid.query)) });
});

// ?acak=ya → data dibuat acak oleh server (seperti mode latihan di aplikasi).
router.get('/:slug/tebak-langkah', validasi({ params: paramSlug, query: skemaQueryTebak }), (req, res) => {
  const algoritma = ambilAlgoritma(req.valid.params.slug);
  const { jumlah, seed, acak } = req.valid.query;
  const data =
    acak === 'ya'
      ? buatLatihanAcak(algoritma.slug, { jumlah, seed })
      : buatTebakLangkah(algoritma.slug, inputDenganContoh(algoritma, req.valid.query), { jumlah, seed });
  res.json({ data });
});

// Kuis latihan dikirim beserta kunci & pembahasan agar bisa dikerjakan offline
// dan langsung diberi umpan balik. Server tetap menilai ulang saat aktivitas dikirim.
router.get('/:slug/kuis', validasi({ params: paramSlug }), (req, res) => {
  res.json({ data: ambilAlgoritma(req.valid.params.slug).kuis });
});

export default router;
