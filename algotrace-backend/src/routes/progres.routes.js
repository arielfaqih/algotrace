// /api/progres — ringkasan poin, level, streak, progres per algoritma, dan lencana.
import { Router } from 'express';
import { wajibLogin } from '../middleware/auth.js';
import { ringkasanProgres } from '../services/aktivitas.js';

const router = Router();

router.get('/', wajibLogin, (req, res) => {
  res.json({ data: ringkasanProgres(req.pengguna.id) });
});

export default router;
