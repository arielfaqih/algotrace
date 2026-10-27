// Menyalin modul bersama (mesin tracing, aturan poin, konten) dari backend ke aplikasi.
//
// Folder src/shared di aplikasi dan di backend harus SAMA PERSIS agar visualisasi,
// soal, dan poin di HP sama dengan yang dihitung server. Jika kamu mengubah file
// di algotrace-backend/src/shared, jalankan:  npm run salin-shared
//
// Skrip ini menganggap kedua folder berada berdampingan:
//   algotrace/
//   ├── algotrace-backend/
//   └── algotrace-mobile/
const fs = require('node:fs');
const path = require('node:path');

const sumber = path.resolve(__dirname, '../../algotrace-backend/src/shared');
const tujuan = path.resolve(__dirname, '../src/shared');

if (!fs.existsSync(sumber)) {
  console.error(`Folder backend tidak ditemukan: ${sumber}`);
  console.error('Letakkan folder algotrace-backend di samping algotrace-mobile, lalu jalankan lagi.');
  process.exit(1);
}

fs.rmSync(tujuan, { recursive: true, force: true });
fs.cpSync(sumber, tujuan, { recursive: true });
console.log(`Modul bersama disalin:\n  dari ${sumber}\n  ke   ${tujuan}`);
