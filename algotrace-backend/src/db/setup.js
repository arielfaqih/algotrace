// npm run db:setup  → membuat tabel dan menambah akun demo.
// npm run db:reset  → menghapus database lama lalu melakukan hal yang sama.
import { existsSync, rmSync } from 'node:fs';
import config from '../config/index.js';

const reset = process.argv.includes('--reset');

if (reset && config.dbPath !== ':memory:') {
  if (config.env === 'production') {
    console.error('db:reset tidak boleh dijalankan saat NODE_ENV=production.');
    process.exit(1);
  }
  for (const akhiran of ['', '-wal', '-shm']) {
    const file = config.dbPath + akhiran;
    if (existsSync(file)) rmSync(file);
  }
  console.log('Database lama dihapus.');
}

// Import setelah file lama dihapus agar koneksi membuka database baru.
const { siapkanSkema } = await import('./index.js');
const { isiDataDemo, AKUN_DEMO } = await import('./seed-demo.js');

siapkanSkema();
console.log(`Tabel siap di ${config.dbPath}`);

if (config.env !== 'production') {
  const dibuat = await isiDataDemo();
  if (dibuat) {
    console.log(`\nAkun demo: ${AKUN_DEMO.email} / ${AKUN_DEMO.kataSandi} (${AKUN_DEMO.nama})\n`);
  }
}
