// /api/progres — ringkasan poin, level, progres per algoritma, dan lencana milik pengguna.
import { Router } from 'express';
import { wajibLogin } from '../middleware/auth.js';
import { ringkasanProgres } from '../services/progres.js';

const router = Router();

router.get('/', wajibLogin, (req, res) => {
  res.json({ data: ringkasanProgres(req.pengguna.id) });
});

export default router;
