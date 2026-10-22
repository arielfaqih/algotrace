// Memvalidasi params, query, dan body dengan skema Zod.
// Hasil yang sudah bersih disimpan di req.valid (mis. req.valid.body).
import { z } from 'zod';
import { AppError } from '../utils/AppError.js';

// Pesan kesalahan bawaan Zod dalam Bahasa Indonesia.
z.config(z.locales.id());

export function validasi(skema) {
  return (req, res, next) => {
    const valid = {};
    for (const bagian of ['params', 'query', 'body']) {
      if (!skema[bagian]) continue;
      const hasil = skema[bagian].safeParse(req[bagian] ?? {});
      if (!hasil.success) {
        throw new AppError(
          400,
          'VALIDASI_GAGAL',
          'Data yang dikirim tidak valid.',
          hasil.error.issues.map((i) => ({ kolom: i.path.join('.') || bagian, pesan: i.message })),
        );
      }
      valid[bagian] = hasil.data;
    }
    req.valid = valid;
    next();
  };
}
