# AlgoTrace Backend

Backend REST API untuk **AlgoTrace**, aplikasi mobile pembelajaran algoritma berbasis tracing interaktif untuk siswa kelas X SMA/SMK (Tugas Besar IK300 Mobile Programming).

Dibangun dengan **Node.js + Express + SQLite**. Database berupa satu file, jadi tidak perlu memasang XAMPP, MySQL, atau server database lain.

## Isi backend

| Fitur | Keterangan |
| --- | --- |
| Akun | Daftar dan masuk untuk siswa dan guru (JWT, kata sandi di-hash dengan bcrypt) |
| Konten | Materi, pseudocode, contoh, dan kuis untuk linear search, binary search, bubble sort, selection sort |
| Mesin tracing | Menghasilkan langkah visualisasi untuk data apa pun (3–10 angka) |
| Tebak Langkah | Soal "tebak langkah berikutnya" yang dibuat otomatis dari jalannya algoritma |
| Aktivitas dan sinkronisasi | Satu endpoint untuk mencatat aktivitas, termasuk aktivitas yang terkumpul saat offline |
| Gamifikasi | Poin, 5 level, 8 lencana, dan status "dikuasai" per algoritma, semuanya dihitung di server |
| Kelas | Guru membuat kelas, siswa bergabung dengan kode, papan peringkat, pemantauan progres siswa |
| Evaluasi | Pretest dan posttest dengan N-gain, kuesioner SUS, dan rekap untuk laporan pengujian |

Kontrak lengkap setiap endpoint ada di [docs/API.md](docs/API.md). Berikan file itu ke tim frontend.

## Prasyarat

**Node.js versi 22.13 atau lebih baru.** Disarankan versi LTS terbaru dari [nodejs.org](https://nodejs.org). Cek versimu di terminal:

```bash
node -v
```

Versi ini dibutuhkan karena backend memakai modul SQLite bawaan Node.js (`node:sqlite`).

## Menjalankan pertama kali

1. Ekstrak folder, lalu buka di VS Code (**File → Open Folder**).
2. Buka terminal VS Code (menu **Terminal → New Terminal**), lalu pasang dependensi:

   ```bash
   npm install
   ```

3. Buat file `.env` dari contohnya.

   Windows (PowerShell):

   ```powershell
   Copy-Item .env.example .env
   ```

   macOS/Linux:

   ```bash
   cp .env.example .env
   ```

   Buka `.env` dan ganti `JWT_SECRET` dengan teks acak yang panjang.

4. Siapkan database dan akun demo:

   ```bash
   npm run db:setup
   ```

5. Nyalakan server:

   ```bash
   npm run dev
   ```

   Terminal akan menampilkan alamat yang bisa dipakai, misalnya:

   ```
   AlgoTrace API menyala (development)
     Di laptop ini      : http://localhost:3000/api
     Emulator Android   : http://10.0.2.2:3000/api
     HP di Wi-Fi yang sama: http://192.168.1.10:3000/api
   ```

6. Buka `http://localhost:3000/api/health` di browser. Jika muncul `"status":"ok"`, server berjalan.

`npm run dev` otomatis memuat ulang server setiap ada file yang disimpan.

## Akun demo

Dibuat oleh `npm run db:setup`, lengkap dengan contoh aktivitas, kelas, dan hasil tes.

| Peran | Email | Kata sandi | Keterangan |
| --- | --- | --- | --- |
| Guru | guru@algotrace.id | guru12345 | Pemilik kelas "X-1 Informatika" (kode `DEMO10`) |
| Siswa | siswa1@algotrace.id | siswa12345 | Alya, sudah menguasai 2 algoritma |
| Siswa | siswa2@algotrace.id | siswa12345 | Bima, baru mulai |
| Siswa | siswa3@algotrace.id | siswa12345 | Citra, belum ada aktivitas |

## Mencoba API dari VS Code

1. Pasang ekstensi **REST Client** (VS Code akan menyarankannya otomatis).
2. Buka file `requests.http`.
3. Klik tulisan **Send Request** di atas setiap permintaan. Jalankan permintaan "Masuk" terlebih dahulu agar token terisi.

Untuk melihat isi database, pasang ekstensi **SQLite Viewer** lalu klik file `data/algotrace.db`.

## Menghubungkan aplikasi React Native

Pakai alamat yang dicetak saat server menyala:

| Aplikasi dijalankan di | Alamat API |
| --- | --- |
| HP fisik dengan Expo Go | `http://<IP laptop>:3000/api`, HP dan laptop harus di Wi-Fi yang sama |
| Emulator Android | `http://10.0.2.2:3000/api` |
| Simulator iOS | `http://localhost:3000/api` |

Contoh di aplikasi:

```js
// src/api/config.js
export const API_URL = 'http://192.168.1.10:3000/api';

export async function panggilApi(jalur, { token, ...opsi } = {}) {
  const res = await fetch(`${API_URL}${jalur}`, {
    ...opsi,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  const isi = res.status === 204 ? null : await res.json();
  if (!res.ok) throw new Error(isi.error.pesan);
  return isi.data;
}
```

IP laptop bisa berubah saat berganti Wi-Fi, jadi cek lagi tulisan di terminal sebelum demo. Untuk APK yang memanggil alamat `http://` (bukan `https://`), aktifkan `usesCleartextTraffic` untuk Android lewat plugin `expo-build-properties`.

## Keputusan desain yang perlu dipahami tim

**Offline-first.** Draf rencana mensyaratkan fitur inti berjalan tanpa internet. Karena itu:

- `GET /api/konten` mengirim seluruh materi dan kuis sekaligus untuk disimpan di HP.
- Aplikasi menyimpan aktivitas di HP dan mengirimnya ke `POST /api/aktivitas` saat online. Setiap aktivitas membawa `clientId` unik, sehingga pengiriman ulang tidak tercatat dua kali.
- Folder `src/trace/` murni JavaScript tanpa paket tambahan. Tim frontend bisa menyalinnya ke proyek React Native agar visualisasi dan Tebak Langkah tetap jalan offline, dengan hasil yang sama persis dengan server.

**Poin dihitung server.** Aplikasi hanya melaporkan apa yang dilakukan siswa. Server yang menentukan poin, menilai ulang jawaban kuis, menerapkan batas harian, dan memberikan lencana. Aturannya ada di `src/config/gamifikasi.js`.

**Kuis berbeda dengan tes.** Kuis adalah latihan: kunci dikirim agar umpan balik langsung muncul. Pretest dan posttest adalah alat ukur penelitian: kunci tidak pernah dikirim ke aplikasi dan penilaian dilakukan di server.

## Kaitan dengan draf rencana proyek

| Draf rencana | Di backend |
| --- | --- |
| Materi singkat empat algoritma | `GET /api/algoritma/:slug`, isi di `src/data/algoritma/` |
| Visualisasi langkah (maju, mundur, putar otomatis) | `GET /api/algoritma/:slug/trace` |
| Mode Tebak Langkah dengan umpan balik langsung | `GET /api/algoritma/:slug/tebak-langkah` |
| Kuis dengan poin, level, dan lencana | `GET /api/algoritma/:slug/kuis`, `POST /api/aktivitas` |
| Progres per algoritma | `GET /api/progres` |
| Fitur inti berjalan tanpa internet | `GET /api/konten`, sinkronisasi lewat `POST /api/aktivitas` |
| Masalah 4: siswa dan guru tidak punya catatan penguasaan | `GET /api/kelas/:id/progres` |
| Target tambahan: papan peringkat kelas | `GET /api/kelas/:id/peringkat` |
| Target UAS: tes sebelum dan sesudah, kuesioner kegunaan | `/api/evaluasi/*` |

## Skrip npm

| Perintah | Fungsi |
| --- | --- |
| `npm run dev` | Menyalakan server dan memuat ulang otomatis saat file berubah |
| `npm start` | Menyalakan server tanpa muat ulang otomatis |
| `npm run db:setup` | Membuat tabel, mengisi konten, dan menambah akun demo |
| `npm run db:reset` | Menghapus database lalu mengulang `db:setup` dari awal |
| `npm test` | Menjalankan semua pengujian otomatis |

## Pengujian

```bash
npm test
```

Ada 44 pengujian otomatis yang memakai database sementara di memori, jadi tidak mengganggu data di `data/algotrace.db`:

- **Mesin tracing:** hasil pengurutan dan pencarian diuji pada ratusan data acak, dan setiap soal Tebak Langkah diperiksa validitasnya.
- **Konten:** kunci jawaban kuis, tes, dan contoh di materi dicocokkan dengan hasil mesin tracing, jadi salah ketik kunci langsung ketahuan.
- **API:** akun, aktivitas dan poin, kelas dan hak akses, serta evaluasi (rumus N-gain dan SUS).

Hasil `npm test` bisa dilampirkan sebagai bukti pengujian fungsional backend pada laporan UAS.

## Struktur folder

```
algotrace-backend/
├── docs/API.md              Kontrak endpoint untuk tim frontend
├── requests.http            Contoh permintaan untuk REST Client
├── data/                    File database (dibuat otomatis, tidak ikut Git)
├── src/
│   ├── server.js            Titik masuk: menyiapkan database lalu menyalakan server
│   ├── app.js               Susunan Express: keamanan, JSON, rute, penanganan kesalahan
│   ├── config/
│   │   ├── index.js         Membaca .env
│   │   └── gamifikasi.js    Aturan poin, level, dan penguasaan
│   ├── data/                Konten: materi, kuis, tes evaluasi, lencana, pernyataan SUS
│   ├── db/
│   │   ├── schema.sql       Struktur tabel
│   │   ├── index.js         Koneksi SQLite dan transaksi
│   │   ├── sinkron-konten.js Menyalin konten dari src/data ke database
│   │   ├── setup.js         Skrip db:setup dan db:reset
│   │   └── seed-demo.js     Akun dan data demo
│   ├── middleware/          Login (JWT), validasi (Zod), penanganan kesalahan
│   ├── routes/              Satu file per kelompok endpoint
│   ├── services/            Logika: pengguna, poin dan lencana, progres, kelas, evaluasi
│   ├── trace/               Mesin tracing murni JavaScript (bisa disalin ke frontend)
│   └── utils/AppError.js    Kesalahan yang aman ditampilkan ke pengguna
└── tests/                   Pengujian otomatis
```

## Mengubah konten

Edit file di `src/data/` (misalnya menambah soal kuis di `src/data/algoritma/bubble-sort.js`), lalu simpan. Konten disalin ulang ke database setiap server menyala. Jalankan `npm test` setelahnya untuk memastikan kunci jawaban masih benar.

Untuk menambah algoritma baru: buat file konten di `src/data/algoritma/`, buat modul trace di `src/trace/` (lihat `bubble-sort.js` sebagai contoh), lalu daftarkan di `src/data/algoritma/index.js` dan `src/trace/index.js`.

## Konfigurasi `.env`

| Nama | Bawaan | Keterangan |
| --- | --- | --- |
| `PORT` | 3000 | Port server |
| `HOST` | 0.0.0.0 | `0.0.0.0` agar bisa diakses dari HP |
| `DB_PATH` | data/algotrace.db | Lokasi file database |
| `JWT_SECRET` | (contoh) | Wajib diganti; wajib diisi saat `NODE_ENV=production` |
| `JWT_EXPIRES_IN` | 7d | Lama token berlaku |
| `CORS_ORIGIN` | * | Asal yang diizinkan, pisahkan dengan koma |
| `KODE_DAFTAR_GURU` | (kosong) | Jika diisi, pendaftaran guru wajib menyertakan kode ini |

## Masalah umum

| Masalah | Solusi |
| --- | --- |
| Muncul pesan "AlgoTrace butuh Node.js versi 22.13" | Pasang Node.js LTS terbaru, tutup lalu buka lagi VS Code |
| "Port 3000 sudah dipakai" | Ganti `PORT` di `.env`, atau tutup server lain yang masih menyala |
| HP tidak bisa terhubung | Pastikan satu Wi-Fi, pakai IP yang tercetak di terminal, dan izinkan Node.js di Windows Firewall untuk jaringan Private. Wi-Fi kampus kadang memblokir koneksi antarperangkat; pakai hotspot HP sebagai alternatif. |
| Data demo ingin dikembalikan seperti semula | `npm run db:reset` |

## Menyimpan ke GitHub

```bash
git init
git add .
git commit -m "Backend AlgoTrace: API, mesin tracing, dan pengujian"
git branch -M main
git remote add origin https://github.com/<nama-tim>/algotrace-backend.git
git push -u origin main
```

`node_modules/`, `.env`, dan file database sudah dikecualikan lewat `.gitignore`.

## Referensi

- Brooke, J. (1996). SUS: A "quick and dirty" usability scale. Dalam *Usability Evaluation in Industry*. Taylor & Francis.
- Bangor, A., Kortum, P. T., & Miller, J. T. (2008). An empirical evaluation of the System Usability Scale. *International Journal of Human–Computer Interaction*, 24(6), 574–594.
- Hake, R. R. (1998). Interactive-engagement versus traditional methods. *American Journal of Physics*, 66(1), 64–74.
- Naps, T. L., dkk. (2002). Exploring the role of visualization and engagement in computer science education. *ITiCSE Working Group Reports*, 131–152.
