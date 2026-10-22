// Autentikasi dengan JSON Web Token (JWT).
// Aplikasi mengirim header: Authorization: Bearer <token>
import jwt from 'jsonwebtoken';
import config from '../config/index.js';
import { AppError } from '../utils/AppError.js';
import { ambilPengguna } from '../services/pengguna.js';

export function buatToken(pengguna) {
  return jwt.sign({ peran: pengguna.peran }, config.jwtSecret, {
    subject: String(pengguna.id),
    expiresIn: config.jwtExpiresIn,
  });
}

/** Wajib login. Data pengguna tersedia di req.pengguna. */
export function wajibLogin(req, res, next) {
  const [skema, token] = (req.get('authorization') ?? '').split(' ');
  if (skema !== 'Bearer' || !token) {
    throw new AppError(401, 'BELUM_LOGIN', 'Silakan masuk terlebih dahulu.');
  }
  let payload;
  try {
    payload = jwt.verify(token, config.jwtSecret);
  } catch {
    throw new AppError(401, 'TOKEN_TIDAK_VALID', 'Sesi berakhir atau token tidak valid. Silakan masuk lagi.');
  }
  const pengguna = ambilPengguna(Number(payload.sub));
  if (!pengguna) throw new AppError(401, 'TOKEN_TIDAK_VALID', 'Akun tidak ditemukan. Silakan masuk lagi.');
  req.pengguna = pengguna;
  next();
}

/** Membatasi akses berdasarkan peran, mis. wajibPeran('guru'). Dipasang setelah wajibLogin. */
export function wajibPeran(...daftarPeran) {
  return (req, res, next) => {
    if (!daftarPeran.includes(req.pengguna.peran)) {
      throw new AppError(403, 'AKSES_DITOLAK', `Fitur ini hanya untuk ${daftarPeran.join(' atau ')}.`);
    }
    next();
  };
}
