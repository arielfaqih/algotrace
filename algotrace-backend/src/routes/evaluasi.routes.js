// /api/evaluasi — pre-test, post-test, kuesioner SUS, dan rekap untuk guru.
import { Router } from 'express';
import { z } from 'zod';
import { validasi } from '../middleware/validasi.js';
import { wajibLogin, wajibPeran } from '../middleware/auth.js';
import { PERNYATAAN_SUS, SKALA_SUS } from '../data/sus.js';
import { kelasDenganAkses } from '../services/kelas.js';
import {
  soalTesUntukSiswa,
  simpanHasilTes,
  simpanSus,
  hasilEvaluasiPengguna,
  ringkasanEvaluasi,
} from '../services/evaluasi.js';

const router = Router();
router.use(wajibLogin);

const skemaJawabanTes = z.object({
  jawaban: z
    .array(z.object({ soalId: z.string().min(1).max(40), pilihan: z.number().int().min(0).max(9) }))
    .min(1)
    .max(50),
});

// Soal tes tanpa kunci + status apakah pretest/posttest sudah dikerjakan.
router.get('/tes', wajibPeran('siswa'), (req, res) => {
  const hasil = hasilEvaluasiPengguna(req.pengguna.id);
  res.json({
    data: {
      sudahPretest: hasil.pretest !== null,
      sudahPosttest: hasil.posttest !== null,
      soal: soalTesUntukSiswa(),
    },
  });
});

router.post(
  '/tes/:jenis',
  wajibPeran('siswa'),
  validasi({ params: z.object({ jenis: z.enum(['pretest', 'posttest']) }), body: skemaJawabanTes }),
  (req, res) => {
    const hasil = simpanHasilTes(req.pengguna.id, req.valid.params.jenis, req.valid.body.jawaban);
    res.status(201).json({ data: hasil });
  },
);

router.get('/sus', (req, res) => {
  res.json({ data: { skala: SKALA_SUS, pernyataan: PERNYATAAN_SUS.map((teks, i) => ({ nomor: i + 1, teks })) } });
});

router.post(
  '/sus',
  validasi({
    body: z.object({
      jawaban: z.array(z.number().int().min(1).max(5)).length(PERNYATAAN_SUS.length, {
        error: `Isi semua ${PERNYATAAN_SUS.length} pernyataan dengan angka 1 sampai 5.`,
      }),
    }),
  }),
  (req, res) => {
    res.status(201).json({ data: simpanSus(req.pengguna.id, req.valid.body.jawaban) });
  },
);

// Hasil evaluasi milik sendiri.
router.get('/saya', (req, res) => {
  res.json({ data: hasilEvaluasiPengguna(req.pengguna.id) });
});

// Rekap untuk laporan pengujian: rata-rata pretest/posttest, N-gain, SUS, dan analisis per soal.
router.get(
  '/ringkasan',
  wajibPeran('guru'),
  validasi({ query: z.object({ kelasId: z.coerce.number().int().positive().optional() }) }),
  (req, res) => {
    const { kelasId } = req.valid.query;
    if (kelasId) kelasDenganAkses(kelasId, req.pengguna, { hanyaPemilik: true });
    res.json({ data: ringkasanEvaluasi(req.pengguna.id, kelasId ?? null) });
  },
);

export default router;
