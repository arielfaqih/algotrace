// /api/konten — seluruh konten dalam satu permintaan, untuk disimpan aplikasi (cache offline).
import { Router } from 'express';
import { VERSI_KONTEN, semuaKonten } from '../services/konten.js';

const router = Router();

// GET /api/konten/versi — cek ringan: unduh ulang konten hanya jika versinya berubah.
router.get('/versi', (req, res) => {
  res.json({ data: { versi: VERSI_KONTEN } });
});

router.get('/', (req, res) => {
  res.json({ data: semuaKonten() });
});

export default router;
