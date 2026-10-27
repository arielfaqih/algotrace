// Semua rute API, diawali /api.
import { Router } from 'express';
import { VERSI_KONTEN } from '../services/konten.js';
import authRoutes from './auth.routes.js';
import kontenRoutes from './konten.routes.js';
import algoritmaRoutes from './algoritma.routes.js';
import aktivitasRoutes from './aktivitas.routes.js';
import progresRoutes from './progres.routes.js';
import lencanaRoutes from './lencana.routes.js';

const router = Router();

// Cek cepat apakah server menyala (dipakai tombol "Tes koneksi" di aplikasi).
router.get('/health', (req, res) => {
  res.json({ data: { status: 'ok', versiKonten: VERSI_KONTEN, waktu: new Date().toISOString() } });
});

router.use('/auth', authRoutes);
router.use('/konten', kontenRoutes);
router.use('/algoritma', algoritmaRoutes);
router.use('/aktivitas', aktivitasRoutes);
router.use('/progres', progresRoutes);
router.use('/lencana', lencanaRoutes);

export default router;
