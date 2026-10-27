# AlgoTrace Backend

Backend REST API untuk **AlgoTrace**, aplikasi untuk memvisualisasikan dan melatih penelusuran (tracing) algoritma (Tugas Besar IK300 Mobile Programming).

Dibangun dengan **Node.js + Express + SQLite**. Database berupa satu file, jadi tidak perlu memasang XAMPP, MySQL, atau server database lain.

Backend ini **opsional** bagi aplikasi. Aplikasi bisa dipakai penuh tanpa server. Server dipakai untuk:

- **Akun opsional:** mencadangkan progres dan memulihkannya di HP lain.
- **Pembaruan konten:** materi, kuis, dan tips bisa diubah tanpa membangun ulang aplikasi.
- **API publik:** trace visualisasi dan soal Tebak Langkah bisa diambil lewat HTTP, misalnya untuk demo atau pengujian.

Kontrak lengkap setiap endpoint ada di [docs/API.md](docs/API.md).

## Prasyarat

**Node.js versi 22.13 atau lebih baru** (disarankan LTS terbaru dari [nodejs.org](https://nodejs.org)). Cek dengan `node -v`. Versi ini dibutuhkan karena backend memakai modul SQLite bawaan Node.js.

## Menjalankan pertama kali

1. Buka folder `algotrace-backend` di VS Code, lalu buka terminal (**Terminal → New Terminal**).
2. Pasang dependensi:

   ```bash
   npm install
   ```

3. Buat file `.env` dari contohnya, lalu ganti `JWT_SECRET` dengan teks acak yang panjang.

   ```bash
   cp .env.example .env            # macOS/Linux
   Copy-Item .env.example .env     # Windows PowerShell
   ```

4. Siapkan database dan akun demo:

   ```bash
   npm run db:setup
   ```

5. Nyalakan server:

   ```bash
   npm run dev
   ```

   Terminal menampilkan alamat yang bisa dipakai, misalnya:

   ```
   AlgoTrace API menyala (development)
     Di laptop ini      : http://localhost:3000/api
     Emulator Android   : http://10.0.2.2:3000/api
     HP di Wi-Fi yang sama: http://192.168.1.10:3000/api
   ```

6. Buka `http://localhost:3000/api/health` di browser. Jika muncul `"status":"ok"`, server berjalan.

**Akun demo:** `demo@algotrace.id` / `demo12345` (Raditya, Level 2 • 120 XP, streak 3 hari).

## Menghubungkan aplikasi

Di aplikasi, buka **Profil → Server**, isi alamat yang tercetak di terminal (misalnya `192.168.1.10:3000`), lalu tekan **Simpan & Tes Koneksi**. HP dan laptop harus berada di Wi-Fi yang sama. Setelah itu bagian **Cadangkan progres** bisa dipakai untuk membuat akun atau masuk.

## Struktur folder

```
algotrace-backend/
├── docs/API.md              Kontrak endpoint
├── requests.http            Contoh permintaan untuk ekstensi REST Client
├── data/                    File database (dibuat otomatis, tidak ikut Git)
├── src/
│   ├── shared/              ⚑ Modul bersama, SAMA PERSIS dengan aplikasi mobile
│   │   ├── trace/           Mesin tracing: langkah visualisasi dan soal Tebak Langkah
│   │   ├── gamifikasi/      Aturan poin, level, streak, lencana, dan penguasaan
│   │   └── konten/          Materi, template program, kuis, lencana, dan tips
│   ├── server.js            Titik masuk
│   ├── app.js               Susunan Express: keamanan, JSON, rute, penanganan kesalahan
│   ├── config/index.js      Membaca .env
│   ├── db/                  Skema SQLite, koneksi, skrip setup, dan akun demo
│   ├── middleware/          Login (JWT), validasi (Zod), penanganan kesalahan
│   ├── routes/              Satu file per kelompok endpoint
│   ├── services/            Logika: pengguna, konten, aktivitas dan progres
│   └── utils/AppError.js    Kesalahan yang aman ditampilkan ke pengguna
└── tests/                   Pengujian otomatis
```

### Folder `src/shared`

Folder ini dipakai bersama oleh backend dan aplikasi. Isinya JavaScript murni tanpa paket tambahan, sehingga berjalan di Node.js maupun di HP. Dengan begitu, visualisasi, soal, dan perhitungan poin di HP selalu sama dengan di server.

Jika kamu mengubah isi `src/shared` di backend, salin ke aplikasi dengan menjalankan `npm run salin-shared` di folder `algotrace-mobile`.

### Database

Hanya ada dua tabel: `pengguna` dan `aktivitas`. Konten dibaca langsung dari `src/shared/konten`. Poin, level, streak, dan lencana tidak disimpan, tetapi dihitung ulang dari riwayat aktivitas setiap kali diminta. Hasilnya selalu sama dengan yang dihitung aplikasi.

## Skrip npm

| Perintah | Fungsi |
| --- | --- |
| `npm run dev` | Menyalakan server dan memuat ulang otomatis saat file berubah |
| `npm start` | Menyalakan server tanpa muat ulang otomatis |
| `npm run db:setup` | Membuat tabel dan akun demo |
| `npm run db:reset` | Menghapus database lalu mengulang `db:setup` |
| `npm test` | Menjalankan semua pengujian otomatis |

## Pengujian

```bash
npm test
```

Ada 47 pengujian otomatis yang memakai database sementara di memori:

- **Mesin tracing:** hasil pengurutan dan pencarian diuji pada ratusan data acak, dan setiap soal Tebak Langkah diperiksa kelengkapan dan kebenaran jawabannya.
- **Konten:** kunci jawaban kuis dan contoh di materi dicocokkan dengan hasil mesin tracing. Data dan hasil di template program juga diperiksa.
- **Gamifikasi:** poin, batas harian, level, streak (termasuk pergantian hari menurut WIB), target mingguan, penguasaan, dan lencana.
- **API:** akun, konten, aktivitas, sinkronisasi ulang yang aman, dan pemulihan riwayat.

Hasil `npm test` bisa dilampirkan sebagai bukti pengujian fungsional pada laporan UAS.

## Mengubah konten

Edit file di `src/shared/konten/` (misalnya menambah soal di `algoritma/bubble-sort.js`), simpan, lalu restart server. Jalankan `npm test` untuk memastikan kunci jawaban masih benar, lalu `npm run salin-shared` di folder aplikasi.

Aplikasi yang sudah terhubung ke server akan mengunduh konten baru secara otomatis, karena versi konten berubah.

## Konfigurasi `.env`

| Nama | Bawaan | Keterangan |
| --- | --- | --- |
| `PORT` | 3000 | Port server |
| `HOST` | 0.0.0.0 | `0.0.0.0` agar bisa diakses dari HP |
| `DB_PATH` | data/algotrace.db | Lokasi file database |
| `JWT_SECRET` | (contoh) | Wajib diganti; wajib diisi saat `NODE_ENV=production` |
| `JWT_EXPIRES_IN` | 30d | Lama token berlaku |
| `CORS_ORIGIN` | * | Asal yang diizinkan, pisahkan dengan koma |

## Masalah umum

| Masalah | Solusi |
| --- | --- |
| "AlgoTrace butuh Node.js versi 22.13" | Pasang Node.js LTS terbaru, lalu buka ulang VS Code |
| "Database masih memakai struktur lama" | Database dari versi sebelumnya (yang masih ada kelas dan evaluasi). Jalankan `npm run db:reset`. |
| "Port 3000 sudah dipakai" | Ganti `PORT` di `.env`, atau tutup server lain yang masih menyala |
| HP tidak bisa terhubung | Pastikan satu Wi-Fi, pakai IP yang tercetak di terminal, dan izinkan Node.js di Windows Firewall untuk jaringan Private. Wi-Fi kampus kadang memblokir koneksi antarperangkat; pakai hotspot HP sebagai gantinya. |
