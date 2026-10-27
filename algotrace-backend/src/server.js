// Titik masuk: menyiapkan database lalu menyalakan server.
import os from 'node:os';
import config from './config/index.js';
import { siapkanSkema } from './db/index.js';
import { buatApp } from './app.js';

try {
  siapkanSkema();
} catch (err) {
  console.error(`\n${err.message}\n`);
  process.exit(1);
}
const app = buatApp();

/** Alamat IP laptop di jaringan Wi-Fi, untuk diakses dari HP. */
function alamatJaringanLokal() {
  return Object.values(os.networkInterfaces())
    .flat()
    .filter((i) => i && i.family === 'IPv4' && !i.internal)
    .map((i) => i.address);
}

const server = app.listen(config.port, config.host, () => {
  console.log(`\nAlgoTrace API menyala (${config.env})`);
  console.log(`  Di laptop ini      : http://localhost:${config.port}/api`);
  console.log(`  Emulator Android   : http://10.0.2.2:${config.port}/api`);
  for (const ip of alamatJaringanLokal()) {
    console.log(`  HP di Wi-Fi yang sama: http://${ip}:${config.port}/api`);
  }
  console.log('\nTekan Ctrl+C untuk berhenti.\n');
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`Port ${config.port} sudah dipakai program lain. Ganti PORT di file .env atau tutup program tersebut.`);
    process.exit(1);
  }
  throw err;
});
