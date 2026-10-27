-- Skema database AlgoTrace (SQLite), versi 2.
-- Konten belajar (materi, kuis, lencana) tidak disimpan di database,
-- melainkan dibaca langsung dari folder src/shared/konten.
-- Waktu disimpan sebagai teks ISO 8601 UTC, misalnya 2026-10-20T08:30:00.000Z.

CREATE TABLE IF NOT EXISTS pengguna (
  id               INTEGER PRIMARY KEY AUTOINCREMENT,
  nama             TEXT NOT NULL,
  email            TEXT NOT NULL UNIQUE,
  kata_sandi_hash  TEXT NOT NULL,
  dibuat_pada      TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

-- Riwayat aktivitas belajar. Poin, level, lencana, dan progres dihitung ulang
-- dari tabel ini dengan modul src/shared/gamifikasi (sama dengan di aplikasi).
-- client_id dibuat aplikasi (UUID) agar sinkronisasi ulang tidak mencatat dua kali.
CREATE TABLE IF NOT EXISTS aktivitas (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  pengguna_id     INTEGER NOT NULL REFERENCES pengguna(id) ON DELETE CASCADE,
  client_id       TEXT NOT NULL,
  jenis           TEXT NOT NULL CHECK (jenis IN ('materi_selesai', 'visualisasi_selesai', 'tebak_langkah', 'kuis')),
  algoritma       TEXT NOT NULL,
  benar           INTEGER,
  total           INTEGER,
  skor            INTEGER,
  durasi_detik    INTEGER,
  dilakukan_pada  TEXT NOT NULL,  -- waktu di HP (bisa lebih awal dari diterima_pada saat offline)
  diterima_pada   TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  UNIQUE (pengguna_id, client_id)
);
CREATE INDEX IF NOT EXISTS idx_aktivitas_pengguna_waktu ON aktivitas (pengguna_id, dilakukan_pada);
