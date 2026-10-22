// /api/algoritma — materi, trace visualisasi, Tebak Langkah, dan kuis.
// Semua endpoint di sini publik (tidak perlu login) karena berisi konten belajar.
import { Router } from 'express';
import { z } from 'zod';
import { db, bacaJson } from '../db/index.js';
import { validasi } from '../middleware/validasi.js';
import { tidakDitemukan } from '../utils/AppError.js';
import { buatTrace, buatTebakLangkah, BATAS } from '../trace/index.js';

const router = Router();

export function formatAlgoritma(r, { lengkap = false } = {}) {
  const dasar = {
    slug: r.slug,
    nama: r.nama,
    kategori: r.kategori,
    urutan: r.urutan,
    ringkasan: r.ringkasan,
    kompleksitas: bacaJson(r.kompleksitas),
  };
  if (!lengkap) return dasar;
  return { ...dasar, materi: bacaJson(r.materi), pseudocode: bacaJson(r.pseudocode), contoh: bacaJson(r.contoh) };
}

export function formatSoalKuis(s) {
  return { id: s.id, pertanyaan: s.pertanyaan, pilihan: bacaJson(s.pilihan), kunci: s.kunci, pembahasan: s.pembahasan };
}

function ambilAlgoritma(slug) {
  const r = db.prepare('SELECT * FROM algoritma WHERE slug = ?').get(slug);
  if (!r) throw tidakDitemukan(`Algoritma "${slug}"`);
  return r;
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
  jumlah: z.coerce.number().int().min(1).max(BATAS.maksSoal).default(8),
  seed: z.coerce.number().int().min(0).max(2147483647).optional(),
});

/** Jika data/target tidak dikirim, pakai contoh dari materi. */
function inputDenganContoh(algoritma, query) {
  const contoh = bacaJson(algoritma.contoh);
  return {
    data: query.data ?? contoh.data,
    target: query.target ?? (query.data ? undefined : contoh.target),
  };
}

router.get('/', (req, res) => {
  const daftar = db.prepare('SELECT * FROM algoritma ORDER BY urutan').all();
  res.json({ data: daftar.map((r) => formatAlgoritma(r)) });
});

router.get('/:slug', validasi({ params: paramSlug }), (req, res) => {
  res.json({ data: formatAlgoritma(ambilAlgoritma(req.valid.params.slug), { lengkap: true }) });
});

router.get('/:slug/trace', validasi({ params: paramSlug, query: skemaQueryTrace }), (req, res) => {
  const algoritma = ambilAlgoritma(req.valid.params.slug);
  res.json({ data: buatTrace(algoritma.slug, inputDenganContoh(algoritma, req.valid.query)) });
});

router.get('/:slug/tebak-langkah', validasi({ params: paramSlug, query: skemaQueryTebak }), (req, res) => {
  const algoritma = ambilAlgoritma(req.valid.params.slug);
  const { jumlah, seed } = req.valid.query;
  res.json({ data: buatTebakLangkah(algoritma.slug, inputDenganContoh(algoritma, req.valid.query), { jumlah, seed }) });
});

// Kuis latihan dikirim beserta kunci & pembahasan agar bisa dikerjakan offline
// dan langsung diberi umpan balik. Server tetap menilai ulang saat aktivitas dikirim.
router.get('/:slug/kuis', validasi({ params: paramSlug }), (req, res) => {
  const algoritma = ambilAlgoritma(req.valid.params.slug);
  const soal = db.prepare(`SELECT * FROM soal WHERE algoritma = ? AND jenis = 'kuis' ORDER BY urutan`).all(algoritma.slug);
  res.json({ data: soal.map(formatSoalKuis) });
});

export default router;
