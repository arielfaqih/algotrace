# Dokumentasi API AlgoTrace

Kontrak antara backend dan aplikasi AlgoTrace. Semua alamat diawali `/api`, misalnya `http://192.168.1.10:3000/api/algoritma`.

Backend bersifat **opsional** bagi aplikasi. Aplikasi bisa dipakai penuh tanpa server: konten, mesin tracing, dan perhitungan poin sudah ada di HP. Server dipakai untuk dua hal:

1. **Akun opsional** untuk mencadangkan progres dan memulihkannya di HP lain.
2. **Pembaruan konten** (materi, kuis, tips) tanpa membangun ulang aplikasi.

## Aturan umum

**Format respons.** Respons berhasil selalu dibungkus `data`, respons gagal selalu dibungkus `error`.

```json
{ "data": { "...": "..." } }
```

```json
{
  "error": {
    "kode": "VALIDASI_GAGAL",
    "pesan": "Data yang dikirim tidak valid.",
    "detail": [{ "kolom": "email", "pesan": "Format email tidak valid." }]
  }
}
```

`pesan` sudah dalam Bahasa Indonesia dan aman ditampilkan langsung ke pengguna. `detail` hanya ada pada kesalahan validasi.

**Login.** Endpoint bertanda 🔒 butuh header berikut. Token berlaku 30 hari.

```
Authorization: Bearer <token>
```

**Kode kesalahan**

| Status | Kode | Arti |
| --- | --- | --- |
| 400 | `VALIDASI_GAGAL`, `INPUT_TIDAK_VALID`, `JSON_TIDAK_VALID` | Data yang dikirim salah |
| 401 | `BELUM_LOGIN`, `TOKEN_TIDAK_VALID` | Perlu masuk (lagi) |
| 401 | `LOGIN_GAGAL` | Email atau kata sandi salah |
| 404 | `TIDAK_DITEMUKAN`, `RUTE_TIDAK_ADA` | Data atau alamat tidak ada |
| 409 | `EMAIL_TERDAFTAR` | Email sudah dipakai |
| 413 | `TERLALU_BESAR` | Data yang dikirim terlalu besar |
| 429 | `TERLALU_BANYAK_PERCOBAAN` | Terlalu sering login/daftar |
| 500 | `KESALAHAN_SERVER` | Kesalahan di server |

## Daftar endpoint

| Metode | Alamat | Login | Kegunaan |
| --- | --- | --- | --- |
| GET | `/health` | | Cek server menyala (tombol "Tes koneksi") |
| POST | `/auth/daftar` | | Buat akun |
| POST | `/auth/masuk` | | Masuk |
| GET | `/auth/saya` | 🔒 | Data akun sendiri |
| PATCH | `/auth/saya` | 🔒 | Ubah nama |
| GET | `/konten` | | Semua konten untuk cache offline |
| GET | `/konten/versi` | | Versi konten |
| GET | `/algoritma` | | Daftar algoritma |
| GET | `/algoritma/:slug` | | Materi lengkap dan template program |
| GET | `/algoritma/:slug/trace` | | Langkah visualisasi |
| GET | `/algoritma/:slug/tebak-langkah` | | Langkah + soal Tebak Langkah |
| GET | `/algoritma/:slug/kuis` | | Soal kuis |
| POST | `/aktivitas` | 🔒 | Kirim atau sinkronkan aktivitas belajar |
| GET | `/aktivitas` | 🔒 | Riwayat aktivitas (untuk memulihkan progres) |
| GET | `/progres` | 🔒 | Poin, level, streak, progres, lencana |
| GET | `/lencana` | | Daftar semua lencana |

Nilai `slug`: `linear-search`, `binary-search`, `bubble-sort`, `selection-sort`.

---

## Akun

### POST /auth/daftar

```json
{ "nama": "Raditya", "email": "raditya@contoh.id", "kataSandi": "minimal8karakter" }
```

Aplikasi mengisi `nama` dengan nama panggilan yang diketik di layar sambutan. Respons `201`:

```json
{
  "data": {
    "token": "eyJhbGciOi...",
    "pengguna": { "id": 5, "nama": "Raditya", "email": "raditya@contoh.id", "dibuatPada": "2026-10-20T08:00:00.000Z" }
  }
}
```

### POST /auth/masuk

Body `{ "email": "...", "kataSandi": "..." }`. Respons sama dengan daftar.

### GET /auth/saya 🔒 dan PATCH /auth/saya 🔒

`GET` mengembalikan objek `pengguna`. `PATCH` dengan body `{ "nama": "Nama Baru" }` mengubah nama (2–40 karakter).

---

## Konten belajar

### GET /konten

Satu permintaan berisi semua konten. Aplikasi menyimpannya di HP dan hanya mengunduh ulang jika `versi` berubah.

```json
{
  "data": {
    "versi": "bb9afdaaddb9",
    "batasInput": { "minData": 3, "maksData": 10, "minNilai": -99, "maksNilai": 999, "maksSoal": 15 },
    "algoritma": [ { "slug": "linear-search", "...": "lihat GET /algoritma/:slug", "kuis": [ "..." ] } ],
    "lencana": [ { "kode": "langkah-pertama", "nama": "Langkah Pertama", "deskripsi": "...", "ikon": "shoe-print" } ],
    "tips": [ "Tulis nilai tiap variabel di secarik kertas..." ],
    "kutipan": [ "Tracing variabel langkah demi langkah adalah kunci memahami algoritma." ]
  }
}
```

`ikon` adalah nama ikon MaterialCommunityIcons (@expo/vector-icons).

### GET /konten/versi

`{ "data": { "versi": "bb9afdaaddb9" } }`. Versi berubah otomatis setiap ada perubahan di folder `src/shared/konten`.

### GET /algoritma/:slug

```json
{
  "data": {
    "slug": "bubble-sort",
    "nama": "Bubble Sort",
    "kategori": "pengurutan",
    "urutan": 3,
    "deskripsiSingkat": "Bandingkan dan tukar tetangga",
    "ringkasan": "Mengurutkan data dengan membandingkan pasangan yang bersebelahan ...",
    "ikon": "swap-horizontal",
    "estimasiMenit": 5,
    "kompleksitas": { "terbaik": "O(n²)", "rataRata": "O(n²)", "terburuk": "O(n²)" },
    "contoh": { "data": [5, 1, 4, 2, 8] },
    "idenya": "Bandingkan dua elemen bersebelahan. Kalau kiri lebih besar, tukar. ...",
    "prinsip": "Tukar Tetangga",
    "tahukahKamu": "Dinamakan \"bubble\" karena ...",
    "tipsKuis": "Perhatikan pergeseran nilai terbesar ...",
    "kode": { "python": "def bubble_sort(data):\n    ...", "cpp": "#include <iostream>\n..." },
    "materi": [{ "judul": "Pengertian", "isi": "..." }, { "judul": "Cara kerja", "isi": "1. ...\n2. ..." }],
    "pseudocode": ["untuk i dari 0 sampai n − 2:", "    untuk j dari 0 sampai n − 2 − i:", "..."],
    "jumlahSoalKuis": 5
  }
}
```

`kode.python` dan `kode.cpp` adalah template program yang bisa langsung dijalankan (sudah diuji dengan Python 3 dan `g++ -std=c++17`). `isi` materi berupa teks biasa dengan baris baru `\n`.

### GET /algoritma/:slug/trace

Query (semua opsional):

| Nama | Contoh | Keterangan |
| --- | --- | --- |
| `data` | `5,3,8,1` | 3–10 bilangan bulat dari −99 sampai 999. Jika kosong, dipakai contoh dari materi. |
| `target` | `8` | Wajib untuk pencarian jika `data` diisi. |

Contoh: `GET /api/algoritma/bubble-sort/trace?data=6,2,9,1`

```json
{
  "data": {
    "algoritma": "bubble-sort",
    "input": { "data": [6, 2, 9, 1] },
    "catatan": null,
    "pseudocode": ["..."],
    "jumlahLangkah": 20,
    "langkah": [
      {
        "nomor": 3,
        "aksi": "bandingkan",
        "fase": "Putaran 1 • Perbandingan",
        "judul": "Logika Komparasi",
        "baris": 3,
        "data": [6, 2, 9, 1],
        "sorot": { "aktif": [0, 1], "tukar": [], "terurut": [], "dilewati": [], "minimum": null, "tengah": null, "rentang": null, "ditemukan": null },
        "penanda": [{ "indeks": 0, "teks": "j=0" }, { "indeks": 1, "teks": "j+1=1" }],
        "variabel": { "i": 0, "j": 0 },
        "kondisi": { "teks": "6 > 2", "hasil": true },
        "keterangan": "Bandingkan data[0] = 6 dengan data[1] = 2."
      }
    ],
    "hasil": { "data": [1, 2, 6, 9], "jumlahPerbandingan": 6, "jumlahPenukaran": 4 }
  }
}
```

Setiap elemen `langkah` adalah satu "frame" visualisasi:

| Kolom | Isi |
| --- | --- |
| `fase` | Label tahap, misalnya "Putaran 1 • Perbandingan" atau "Iterasi 2" |
| `judul` | Judul singkat langkah, misalnya "Logika Komparasi" |
| `baris` | Nomor baris pseudocode yang sedang berjalan (mulai 1), atau `null` |
| `data` | Isi array pada langkah itu |
| `sorot` | Indeks yang perlu diwarnai (lihat tabel di bawah) |
| `penanda` | Label di bawah kartu, misalnya `j=0`, `low, mid` |
| `variabel` | Nilai variabel, misalnya `i`, `j`, `min`, `low`, `high`, `mid` |
| `kondisi` | Kondisi yang diperiksa: `teks` dan `hasil` (`true`, `false`, atau `null` jika bukan ya/tidak) |
| `keterangan` | Kalimat penjelasan |

| Kunci `sorot` | Isi | Warna di aplikasi |
| --- | --- | --- |
| `aktif` | indeks yang sedang dibandingkan | kuning |
| `tukar` | dua indeks yang baru ditukar | kuning |
| `terurut` | indeks yang sudah di posisi akhir | hijau + "FIX" |
| `dilewati` | indeks yang sudah tidak mungkin berisi target | pudar |
| `minimum` | indeks minimum sementara (selection sort) | bergaris biru |
| `tengah` | indeks mid (binary search) | biru |
| `rentang` | `[low, high]` rentang pencarian (binary search) | garis bawah biru |
| `ditemukan` | indeks tempat target ditemukan | hijau |

Binary search otomatis mengurutkan data yang belum terurut dan mengisi `catatan` dengan penjelasannya.

### GET /algoritma/:slug/tebak-langkah

Query sama dengan `/trace`, ditambah:

| Nama | Bawaan | Keterangan |
| --- | --- | --- |
| `jumlah` | 5 | Jumlah soal maksimal, 1–15 |
| `seed` | acak | Angka yang sama menghasilkan soal yang sama |
| `acak` | `tidak` | `ya` = data dibuat acak oleh server (seperti mode latihan di aplikasi) |

Respons berisi semua isi `/trace`, ditambah `seed` dan `soal`:

```json
{
  "soal": [
    {
      "id": "s1",
      "jenis": "tukar",
      "tampilkanLangkah": 2,
      "ungkapLangkah": 3,
      "judul": "Apa yang terjadi selanjutnya?",
      "pertanyaan": "Putaran ke-1: data[0] = 16 dibandingkan dengan data[1] = 7.",
      "opsi": [
        { "judul": "Tidak ditukar, lanjut ke 7 dan 27", "deskripsi": "Posisi kedua nilai tetap" },
        { "judul": "Tukar 16 dan 7", "deskripsi": "Posisi kedua nilai dibalik" },
        { "judul": "Urutkan semua sekaligus", "deskripsi": "Langsung memindahkan seluruh nilai ke posisi akhir" }
      ],
      "pilihan": ["Tidak ditukar, lanjut ke 7 dan 27", "Tukar 16 dan 7", "Urutkan semua sekaligus"],
      "jawaban": 1,
      "penjelasan": "16 > 7, jadi keduanya ditukar agar nilai yang lebih besar terus bergeser ke kanan.",
      "petunjuk": "Pada pengurutan menaik, jika nilai kiri lebih besar daripada nilai kanan ...",
      "kondisi": { "ekspresi": "data[0] > data[1]", "nilai": "16 > 7", "hasil": true, "syarat": "Syarat tukar (data[j] > data[j + 1])" },
      "tabel": [{ "label": "temp", "nilai": 16 }, { "label": "data[0] baru", "nilai": 7 }, { "label": "data[1] baru", "nilai": 16 }]
    }
  ]
}
```

- `tampilkanLangkah` dan `ungkapLangkah` adalah **indeks array** `langkah` (mulai 0). Soal ditampilkan bersama keadaan data di `tampilkanLangkah`; langkah `ungkapLangkah` memperlihatkan hasilnya.
- `opsi` berisi judul dan deskripsi untuk kartu jawaban. `pilihan` hanya berisi judulnya.
- `petunjuk` untuk tombol "Petunjuk". `kondisi` untuk kotak "Logika Penelusuran" saat jawaban salah. `tabel` untuk ringkasan nilai setelah menjawab (bisa `null`).

### GET /algoritma/:slug/kuis

```json
{
  "data": [
    { "id": "bb-2", "pertanyaan": "Data [6, 2, 9, 1]. ...", "pilihan": ["[2, 6, 1, 9]", "..."], "kunci": 0, "pembahasan": "..." }
  ]
}
```

Kuis latihan sengaja dikirim beserta `kunci` dan `pembahasan` agar bisa dikerjakan offline dengan umpan balik langsung. Server tetap menilai ulang jawabannya saat aktivitas `kuis` dikirim.

---

## Aktivitas dan progres

Poin, level, streak, lencana, dan status per algoritma **tidak disimpan**, melainkan dihitung ulang dari riwayat aktivitas dengan modul `src/shared/gamifikasi`. Aplikasi memakai modul yang sama, sehingga angka di HP dan di server selalu cocok.

### POST /aktivitas 🔒

Untuk mengirim aktivitas langsung maupun menyinkronkan aktivitas yang terkumpul saat offline. Kirim 1–50 aktivitas sekaligus.

```json
{
  "aktivitas": [
    { "clientId": "c0a8...", "jenis": "materi_selesai", "algoritma": "bubble-sort", "dilakukanPada": "2026-10-20T08:00:00.000Z" },
    { "clientId": "c0a9...", "jenis": "visualisasi_selesai", "algoritma": "bubble-sort" },
    { "clientId": "c0aa...", "jenis": "tebak_langkah", "algoritma": "bubble-sort", "benar": 4, "total": 5, "durasiDetik": 95 },
    { "clientId": "c0ab...", "jenis": "kuis", "algoritma": "bubble-sort", "jawaban": [{ "soalId": "bb-1", "pilihan": 1 }] }
  ]
}
```

| Kolom | Wajib | Keterangan |
| --- | --- | --- |
| `clientId` | ya | ID unik buatan aplikasi (UUID), dibuat saat aktivitas terjadi |
| `jenis` | ya | `materi_selesai`, `visualisasi_selesai`, `tebak_langkah`, atau `kuis` |
| `algoritma` | ya | slug algoritma |
| `dilakukanPada` | tidak | Waktu aktivitas di HP (ISO 8601). Waktu di masa depan disamakan dengan waktu server. |
| `durasiDetik` | tidak | Lama aktivitas, maksimal 4 jam |
| `benar`, `total` | tebak_langkah | `total` 1–15 |
| `jawaban` | kuis | Pilihan per soal. Soal yang tidak dikirim dihitung salah. |

Respons:

```json
{
  "data": {
    "hasil": [
      { "clientId": "c0aa...", "jenis": "tebak_langkah", "algoritma": "bubble-sort", "status": "diterima", "benar": 4, "total": 5, "skor": 80, "poin": 40 }
    ],
    "poinDiperoleh": 40,
    "lencanaBaru": [{ "kode": "langkah-pertama", "nama": "Langkah Pertama", "deskripsi": "...", "ikon": "shoe-print", "diperoleh": true, "diperolehPada": "..." }],
    "ringkasan": { "...": "sama dengan GET /progres" }
  }
}
```

`status` per aktivitas: `diterima`, `duplikat` (clientId sudah tercatat), atau `ditolak` (ada `alasan`). Ketiganya tidak perlu dikirim ulang. Karena `clientId` mencegah pencatatan ganda, mengirim ulang selalu aman. Aktivitas yang membuat sebuah algoritma dikuasai diberi `algoritmaDikuasai: true`.

**Aturan poin (XP)** di `src/shared/gamifikasi/aturan.js`:

| Aktivitas | Poin |
| --- | --- |
| Materi selesai | 10, sekali per algoritma |
| Visualisasi selesai | 10, sekali per algoritma |
| Tebak Langkah | 10 per jawaban benar, bonus 10 jika semua benar (minimal 5 soal); paling banyak 100 per algoritma per hari |
| Kuis | 10 per tambahan jawaban benar dibanding skor terbaik sebelumnya |

Algoritma **dikuasai** jika skor kuis terbaik ≥ 80 dan akurasi Tebak Langkah terbaik ≥ 80% pada sesi minimal 5 soal. Progres per algoritma terdiri dari 5 tahap (masing-masing 20%): materi, visualisasi, Tebak Langkah, kuis, dikuasai.

Level: 1 Pemula (0 XP), 2 Penjelajah (100), 3 Penelusur (200), 4 Ahli Algoritma (350), 5 Master Trace (550).

Hari dihitung menurut WIB untuk streak dan batas harian. Minggu dimulai hari Senin untuk target mingguan.

### GET /aktivitas 🔒

Riwayat aktivitas, terbaru lebih dulu. Query `batas` (bawaan 50, maksimal 1000). Dipakai aplikasi untuk memulihkan progres di HP baru.

```json
{
  "data": [
    { "clientId": "c0aa...", "jenis": "tebak_langkah", "algoritma": "bubble-sort", "benar": 4, "total": 5, "skor": 80, "durasiDetik": 95, "dilakukanPada": "...", "poin": 40 }
  ]
}
```

### GET /progres 🔒

```json
{
  "data": {
    "poin": 120,
    "level": { "level": 2, "nama": "Penjelajah", "poinMinimal": 100, "poinLevelBerikutnya": 200, "sisaPoin": 80, "persen": 20 },
    "streak": { "jumlah": 3, "aktifHariIni": true },
    "targetMingguan": { "selesai": 2, "target": 4 },
    "akurasi": 80,
    "latihanSelesai": 2,
    "jumlahDikuasai": 1,
    "algoritma": [
      {
        "slug": "linear-search",
        "nama": "Linear Search",
        "kategori": "pencarian",
        "status": "dikuasai",
        "tahapSelesai": 5,
        "persen": 100,
        "materiSelesai": true,
        "visualisasiSelesai": true,
        "tebakLangkah": { "sesi": 1, "benar": 4, "total": 5, "akurasiTerbaik": 80 },
        "kuis": { "percobaan": 1, "skorTerbaik": 80, "benarTerbaik": 4, "totalTerbaik": 5, "skorTerakhir": 80 },
        "dikuasai": true,
        "dikuasaiPada": "2026-10-25T16:02:27.101Z",
        "terakhirAktif": "2026-10-25T16:02:27.101Z"
      }
    ],
    "lencana": [{ "kode": "langkah-pertama", "nama": "Langkah Pertama", "deskripsi": "...", "ikon": "shoe-print", "diperoleh": true, "diperolehPada": "..." }],
    "rekomendasi": { "slug": "binary-search", "nama": "Binary Search", "langkah": "visualisasi", "teks": "Tonton visualisasinya sampai selesai" },
    "peristiwa": [
      { "jenis": "lencana", "kode": "rajin-berlatih", "nama": "Rajin Berlatih", "ikon": "fire", "waktu": "..." },
      { "jenis": "level", "level": 2, "nama": "Penjelajah", "waktu": "..." }
    ]
  }
}
```

- `status`: `belum`, `belajar`, atau `dikuasai`.
- `akurasi`: persen jawaban benar dari semua sesi Tebak Langkah dan kuis (`null` jika belum ada).
- `rekomendasi`: algoritma pertama yang belum dikuasai dan langkah berikutnya (`materi`, `visualisasi`, `tebak`, `kuis`), atau `null` jika semua dikuasai.
- `peristiwa`: lencana yang diperoleh dan kenaikan level, terbaru lebih dulu (untuk layar Notifikasi).

### GET /lencana

Daftar 8 lencana. Syarat perolehannya ada di `SYARAT_LENCANA` pada `src/shared/gamifikasi/hitung.js`.
