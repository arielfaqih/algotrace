-- Skema database AlgoTrace (SQLite).
-- Waktu disimpan sebagai teks ISO 8601 UTC, misalnya 2026-10-20T08:30:00.000Z.
-- Kolom JSON disimpan sebagai TEXT dan diubah ke objek di kode JavaScript.

CREATE TABLE IF NOT EXISTS pengguna (
  id               INTEGER PRIMARY KEY AUTOINCREMENT,
  nama             TEXT NOT NULL,
  email            TEXT NOT NULL UNIQUE,
  kata_sandi_hash  TEXT NOT NULL,
  peran            TEXT NOT NULL CHECK (peran IN ('siswa', 'guru')),
  sekolah          TEXT,
  dibuat_pada      TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

-- Konten diisi otomatis dari folder src/data setiap server dinyalakan.
CREATE TABLE IF NOT EXISTS algoritma (
  slug          TEXT PRIMARY KEY,
  nama          TEXT NOT NULL,
  kategori      TEXT NOT NULL CHECK (kategori IN ('pencarian', 'pengurutan')),
  urutan        INTEGER NOT NULL,
  ringkasan     TEXT NOT NULL,
  materi        TEXT NOT NULL,   -- JSON: [{ judul, isi }]
  pseudocode    TEXT NOT NULL,   -- JSON: ["baris 1", "baris 2", ...]
  kompleksitas  TEXT NOT NULL,   -- JSON: { terbaik, rataRata, terburuk }
  contoh        TEXT NOT NULL    -- JSON: { data, target? }
);

CREATE TABLE IF NOT EXISTS soal (
  id          TEXT PRIMARY KEY,
  algoritma   TEXT NOT NULL REFERENCES algoritma(slug),
  jenis       TEXT NOT NULL CHECK (jenis IN ('kuis', 'tes')),
  urutan      INTEGER NOT NULL,
  pertanyaan  TEXT NOT NULL,
  pilihan     TEXT NOT NULL,     -- JSON: ["A", "B", "C", "D"]
  kunci       INTEGER NOT NULL,  -- indeks pilihan yang benar (mulai 0)
  pembahasan  TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS lencana (
  kode       TEXT PRIMARY KEY,
  nama       TEXT NOT NULL,
  deskripsi  TEXT NOT NULL,
  ikon       TEXT NOT NULL,
  urutan     INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS kelas (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  nama         TEXT NOT NULL,
  kode         TEXT NOT NULL UNIQUE,  -- kode 6 karakter untuk bergabung
  guru_id      INTEGER NOT NULL REFERENCES pengguna(id) ON DELETE CASCADE,
  dibuat_pada  TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE IF NOT EXISTS anggota_kelas (
  kelas_id        INTEGER NOT NULL REFERENCES kelas(id) ON DELETE CASCADE,
  siswa_id        INTEGER NOT NULL REFERENCES pengguna(id) ON DELETE CASCADE,
  bergabung_pada  TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  PRIMARY KEY (kelas_id, siswa_id)
);

-- Catatan setiap aktivitas belajar (sumber kebenaran untuk poin).
-- client_id dibuat aplikasi (UUID) agar sinkronisasi ulang tidak mencatat dua kali.
CREATE TABLE IF NOT EXISTS aktivitas (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  pengguna_id     INTEGER NOT NULL REFERENCES pengguna(id) ON DELETE CASCADE,
  client_id       TEXT NOT NULL,
  jenis           TEXT NOT NULL CHECK (jenis IN ('materi_selesai', 'visualisasi_selesai', 'tebak_langkah', 'kuis')),
  algoritma       TEXT NOT NULL REFERENCES algoritma(slug),
  benar           INTEGER,
  total           INTEGER,
  skor            INTEGER,
  durasi_detik    INTEGER,
  poin            INTEGER NOT NULL DEFAULT 0,
  dilakukan_pada  TEXT NOT NULL,  -- waktu di perangkat siswa (bisa lebih awal dari diterima_pada saat offline)
  diterima_pada   TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  UNIQUE (pengguna_id, client_id)
);
CREATE INDEX IF NOT EXISTS idx_aktivitas_pengguna_waktu ON aktivitas (pengguna_id, dilakukan_pada);

-- Ringkasan progres per siswa per algoritma, diperbarui setiap ada aktivitas.
CREATE TABLE IF NOT EXISTS progres (
  pengguna_id            INTEGER NOT NULL REFERENCES pengguna(id) ON DELETE CASCADE,
  algoritma              TEXT NOT NULL REFERENCES algoritma(slug),
  materi_selesai         INTEGER NOT NULL DEFAULT 0,
  visualisasi_selesai    INTEGER NOT NULL DEFAULT 0,
  tebak_sesi             INTEGER NOT NULL DEFAULT 0,
  tebak_benar            INTEGER NOT NULL DEFAULT 0,
  tebak_total            INTEGER NOT NULL DEFAULT 0,
  tebak_akurasi_terbaik  INTEGER NOT NULL DEFAULT 0,
  kuis_percobaan         INTEGER NOT NULL DEFAULT 0,
  kuis_benar_terbaik     INTEGER NOT NULL DEFAULT 0,
  kuis_skor_terbaik      INTEGER NOT NULL DEFAULT 0,
  dikuasai               INTEGER NOT NULL DEFAULT 0,
  dikuasai_pada          TEXT,
  diperbarui_pada        TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  PRIMARY KEY (pengguna_id, algoritma)
);

CREATE TABLE IF NOT EXISTS lencana_pengguna (
  pengguna_id     INTEGER NOT NULL REFERENCES pengguna(id) ON DELETE CASCADE,
  lencana         TEXT NOT NULL REFERENCES lencana(kode) ON DELETE CASCADE,
  diperoleh_pada  TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  PRIMARY KEY (pengguna_id, lencana)
);

-- Hasil pre-test dan post-test (masing-masing sekali per siswa).
CREATE TABLE IF NOT EXISTS hasil_tes (
  id               INTEGER PRIMARY KEY AUTOINCREMENT,
  pengguna_id      INTEGER NOT NULL REFERENCES pengguna(id) ON DELETE CASCADE,
  jenis            TEXT NOT NULL CHECK (jenis IN ('pretest', 'posttest')),
  benar            INTEGER NOT NULL,
  total            INTEGER NOT NULL,
  skor             INTEGER NOT NULL,
  rincian          TEXT NOT NULL,  -- JSON: [{ soalId, pilihan, benar }]
  dikerjakan_pada  TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  UNIQUE (pengguna_id, jenis)
);

-- Kuesioner kegunaan System Usability Scale (sekali per pengguna).
CREATE TABLE IF NOT EXISTS hasil_sus (
  pengguna_id  INTEGER PRIMARY KEY REFERENCES pengguna(id) ON DELETE CASCADE,
  jawaban      TEXT NOT NULL,  -- JSON: [10 angka 1–5]
  skor         REAL NOT NULL,
  diisi_pada   TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);
