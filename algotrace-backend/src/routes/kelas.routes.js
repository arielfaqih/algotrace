// /api/kelas — kelas guru, bergabung dengan kode, papan peringkat, dan progres siswa.
import { Router } from 'express';
import { z } from 'zod';
import { db } from '../db/index.js';
import { validasi } from '../middleware/validasi.js';
import { wajibLogin, wajibPeran } from '../middleware/auth.js';
import { AppError, tidakDitemukan } from '../utils/AppError.js';
import {
  buatKodeKelas,
  ambilKelas,
  formatKelas,
  daftarKelasGuru,
  daftarKelasSiswa,
  kelasDenganAkses,
  adalahAnggota,
  anggotaKelas,
  peringkatKelas,
  progresKelas,
} from '../services/kelas.js';

const router = Router();
router.use(wajibLogin);

const paramId = z.object({ id: z.coerce.number().int().positive() });

// Daftar kelas: guru melihat kelas buatannya, siswa melihat kelas yang diikuti.
router.get('/', (req, res) => {
  const data = req.pengguna.peran === 'guru' ? daftarKelasGuru(req.pengguna.id) : daftarKelasSiswa(req.pengguna.id);
  res.json({ data });
});

router.post(
  '/',
  wajibPeran('guru'),
  validasi({ body: z.object({ nama: z.string().trim().min(2).max(60) }) }),
  (req, res) => {
    const { lastInsertRowid } = db
      .prepare('INSERT INTO kelas (nama, kode, guru_id) VALUES (?, ?, ?)')
      .run(req.valid.body.nama, buatKodeKelas(), req.pengguna.id);
    res.status(201).json({ data: formatKelas(ambilKelas(Number(lastInsertRowid))) });
  },
);

router.post(
  '/gabung',
  wajibPeran('siswa'),
  validasi({
    body: z.object({
      kode: z
        .string()
        .trim()
        .toUpperCase()
        .regex(/^[A-Z0-9]{6}$/, { error: 'Kode kelas terdiri dari 6 huruf/angka.' }),
    }),
  }),
  (req, res) => {
    const kelas = db.prepare('SELECT id FROM kelas WHERE kode = ?').get(req.valid.body.kode);
    if (!kelas) throw new AppError(404, 'KODE_TIDAK_DITEMUKAN', 'Kode kelas tidak ditemukan. Periksa lagi kodenya.');
    if (adalahAnggota(kelas.id, req.pengguna.id)) {
      throw new AppError(409, 'SUDAH_BERGABUNG', 'Kamu sudah bergabung di kelas ini.');
    }
    db.prepare('INSERT INTO anggota_kelas (kelas_id, siswa_id) VALUES (?, ?)').run(kelas.id, req.pengguna.id);
    res.status(201).json({ data: formatKelas(ambilKelas(kelas.id)) });
  },
);

router.get('/:id', validasi({ params: paramId }), (req, res) => {
  const kelas = kelasDenganAkses(req.valid.params.id, req.pengguna);
  const pemilik = kelas.guru_id === req.pengguna.id;
  // Email siswa hanya terlihat oleh guru pemilik kelas.
  const anggota = anggotaKelas(kelas.id).map((a) => ({
    id: a.id,
    nama: a.nama,
    ...(pemilik ? { email: a.email } : {}),
    bergabungPada: a.bergabung_pada,
  }));
  res.json({ data: { ...formatKelas(kelas), anggota } });
});

router.get(
  '/:id/peringkat',
  validasi({ params: paramId, query: z.object({ periode: z.enum(['semua', 'minggu']).default('semua') }) }),
  (req, res) => {
    const kelas = kelasDenganAkses(req.valid.params.id, req.pengguna);
    const { periode } = req.valid.query;
    res.json({ data: { kelas: { id: kelas.id, nama: kelas.nama }, periode, peringkat: peringkatKelas(kelas.id, periode, req.pengguna.id) } });
  },
);

router.get('/:id/progres', wajibPeran('guru'), validasi({ params: paramId }), (req, res) => {
  const kelas = kelasDenganAkses(req.valid.params.id, req.pengguna, { hanyaPemilik: true });
  res.json({ data: { kelas: { id: kelas.id, nama: kelas.nama }, ...progresKelas(kelas.id) } });
});

router.delete(
  '/:id/anggota/:siswaId',
  wajibPeran('guru'),
  validasi({ params: paramId.extend({ siswaId: z.coerce.number().int().positive() }) }),
  (req, res) => {
    const kelas = kelasDenganAkses(req.valid.params.id, req.pengguna, { hanyaPemilik: true });
    const { changes } = db
      .prepare('DELETE FROM anggota_kelas WHERE kelas_id = ? AND siswa_id = ?')
      .run(kelas.id, req.valid.params.siswaId);
    if (changes === 0) throw tidakDitemukan('Siswa di kelas ini');
    res.status(204).end();
  },
);

export default router;
