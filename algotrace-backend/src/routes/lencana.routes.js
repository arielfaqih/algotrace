// /api/lencana — daftar semua lencana (publik).
// Lencana yang sudah diperoleh pengguna ada di GET /api/progres.
import { Router } from 'express';
import { db } from '../db/index.js';
import { formatLencana } from '../services/gamifikasi.js';

const router = Router();

router.get('/', (req, res) => {
  res.json({ data: db.prepare('SELECT * FROM lencana ORDER BY urutan').all().map((l) => formatLencana(l)) });
});

export default router;
