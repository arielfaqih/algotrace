// /api/lencana — daftar semua lencana (publik).
// Lencana yang sudah diperoleh pengguna ada di GET /api/progres.
import { Router } from 'express';
import { LENCANA } from '../services/konten.js';

const router = Router();

router.get('/', (req, res) => {
  res.json({ data: LENCANA });
});

export default router;
