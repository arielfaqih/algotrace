// Semua rute API, diawali /api.
import { Router } from 'express';
import { ambilVersiKonten } from '../db/sinkron-konten.js';
import authRoutes from './auth.routes.js';
import kontenRoutes from './konten.routes.js';
import algoritmaRoutes from './algoritma.routes.js';
import aktivitasRoutes from './aktivitas.routes.js';
import progresRoutes from './progres.routes.js';
import lencanaRoutes from './lencana.routes.js';
import kelasRoutes from './kelas.routes.js';
import evaluasiRoutes from './evaluasi.routes.js';

const router = Router();

// Cek cepat apakah server menyala (berguna untuk tes koneksi dari HP).
router.get('/health', (req, res) => {
  res.json({ data: { status: 'ok', versiKonten: ambilVersiKonten(), waktu: new Date().toISOString() } });
});

router.use('/auth', authRoutes);
router.use('/konten', kontenRoutes);
router.use('/algoritma', algoritmaRoutes);
router.use('/aktivitas', aktivitasRoutes);
router.use('/progres', progresRoutes);
router.use('/lencana', lencanaRoutes);
router.use('/kelas', kelasRoutes);
router.use('/evaluasi', evaluasiRoutes);

export default router;
