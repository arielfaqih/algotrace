// /api/konten — seluruh konten dalam satu permintaan, untuk disimpan aplikasi (cache offline).
import { Router } from 'express';
import { db } from '../db/index.js';
import { ambilVersiKonten } from '../db/sinkron-konten.js';
import { formatAlgoritma, formatSoalKuis } from './algoritma.routes.js';
import { formatLencana } from '../services/gamifikasi.js';
import { BATAS } from '../trace/index.js';

const router = Router();

// GET /api/konten/versi — cek ringan: unduh ulang konten hanya jika versinya berubah.
router.get('/versi', (req, res) => {
  res.json({ data: { versi: ambilVersiKonten() } });
});

router.get('/', (req, res) => {
  const soalKuis = db.prepare(`SELECT * FROM soal WHERE jenis = 'kuis' ORDER BY urutan`).all();
  const algoritma = db
    .prepare('SELECT * FROM algoritma ORDER BY urutan')
    .all()
    .map((r) => ({
      ...formatAlgoritma(r, { lengkap: true }),
      kuis: soalKuis.filter((s) => s.algoritma === r.slug).map(formatSoalKuis),
    }));
  res.json({
    data: {
      versi: ambilVersiKonten(),
      batasInput: BATAS,
      algoritma,
      lencana: db.prepare('SELECT * FROM lencana ORDER BY urutan').all().map((l) => formatLencana(l)),
    },
  });
});

export default router;
