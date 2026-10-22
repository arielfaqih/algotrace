// npm run db:setup  → membuat tabel, mengisi konten, dan menambah akun demo.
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
const { siapkanDatabase } = await import('./sinkron-konten.js');
const { isiDataDemo, AKUN_DEMO } = await import('./seed-demo.js');

siapkanDatabase();
console.log(`Tabel dan konten siap di ${config.dbPath}`);

if (config.env !== 'production') {
  const dibuat = await isiDataDemo();
  if (dibuat) {
    console.log('\nAkun demo:');
    console.log(`  Guru  : ${AKUN_DEMO.guru.email} / ${AKUN_DEMO.guru.kataSandi}`);
    for (const s of AKUN_DEMO.siswa) console.log(`  Siswa : ${s.email} / ${s.kataSandi}  (${s.nama})`);
    console.log(`  Kode kelas demo: ${AKUN_DEMO.kodeKelas}\n`);
  }
}
