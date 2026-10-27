// Konfigurasi aplikasi dari file .env (lihat .env.example).
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const AKAR_PROYEK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

const fileEnv = path.join(AKAR_PROYEK, '.env');
if (process.env.NODE_ENV !== 'test' && existsSync(fileEnv)) {
  process.loadEnvFile(fileEnv);
}

const env = process.env.NODE_ENV ?? 'development';

function lokasiDatabase(nilai) {
  if (nilai === ':memory:') return nilai;
  return path.isAbsolute(nilai) ? nilai : path.join(AKAR_PROYEK, nilai);
}

const config = {
  env,
  port: Number(process.env.PORT ?? 3000),
  host: process.env.HOST ?? '0.0.0.0',
  dbPath: lokasiDatabase(process.env.DB_PATH ?? (env === 'test' ? ':memory:' : 'data/algotrace.db')),
  jwtSecret: process.env.JWT_SECRET ?? 'rahasia-pengembangan-ganti-di-produksi',
  // Token berlaku lama karena akun hanya dipakai untuk mencadangkan progres.
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? '30d',
  corsOrigin: process.env.CORS_ORIGIN ?? '*',
};

if (env === 'production' && !process.env.JWT_SECRET) {
  throw new Error('JWT_SECRET wajib diisi di file .env saat NODE_ENV=production.');
}

export default config;
