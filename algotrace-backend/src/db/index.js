// Koneksi database SQLite memakai modul bawaan Node.js (node:sqlite),
// jadi tidak perlu memasang server database apa pun.
import { mkdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import config from '../config/index.js';

let DatabaseSync;
try {
  ({ DatabaseSync } = await import('node:sqlite'));
} catch {
  console.error(
    `\nAlgoTrace butuh Node.js versi 22.13 atau lebih baru (kamu memakai ${process.version}).\n` +
      'Unduh versi LTS terbaru di https://nodejs.org lalu jalankan ulang.\n',
  );
  process.exit(1);
}

const VERSI_SKEMA = 2;

if (config.dbPath !== ':memory:') {
  mkdirSync(path.dirname(config.dbPath), { recursive: true });
}

export const db = new DatabaseSync(config.dbPath);
db.exec('PRAGMA foreign_keys = ON;');
if (config.dbPath !== ':memory:') db.exec('PRAGMA journal_mode = WAL;');

/** Membuat tabel jika belum ada. Aman dijalankan berulang kali. */
export function siapkanSkema() {
  const versi = db.prepare('PRAGMA user_version').get().user_version;
  const adaTabel = db.prepare(`SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = 'pengguna'`).get();
  if (adaTabel && versi < VERSI_SKEMA) {
    throw new Error(
      'Database masih memakai struktur lama (dengan kelas dan evaluasi). Jalankan `npm run db:reset` untuk membuatnya ulang.',
    );
  }
  db.exec(readFileSync(new URL('./schema.sql', import.meta.url), 'utf8'));
  db.exec(`PRAGMA user_version = ${VERSI_SKEMA}`);
}

let dalamTransaksi = false;

/**
 * Menjalankan fn di dalam satu transaksi: semua perubahan disimpan bersama,
 * atau dibatalkan semua jika terjadi kesalahan.
 */
export function transaksi(fn) {
  if (dalamTransaksi) return fn();
  dalamTransaksi = true;
  db.exec('BEGIN');
  try {
    const hasil = fn();
    db.exec('COMMIT');
    return hasil;
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  } finally {
    dalamTransaksi = false;
  }
}
