# Dokumentasi API AlgoTrace

Dokumen ini adalah kontrak antara backend dan aplikasi React Native. Semua alamat diawali `/api`, misalnya `http://192.168.1.10:3000/api/algoritma`.

## Aturan umum

**Format respons.** Respons berhasil selalu dibungkus `data`. Respons gagal selalu dibungkus `error`.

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

**Login.** Endpoint bertanda 🔒 butuh header berikut. Token berlaku 7 hari.

```
Authorization: Bearer <token>
```

**Kode kesalahan yang perlu ditangani aplikasi**

| Status | Kode | Arti |
| --- | --- | --- |
| 400 | `VALIDASI_GAGAL`, `INPUT_TIDAK_VALID`, `JSON_TIDAK_VALID` | Data yang dikirim salah |
| 401 | `BELUM_LOGIN`, `TOKEN_TIDAK_VALID` | Arahkan ke layar masuk |
| 401 | `LOGIN_GAGAL` | Email atau kata sandi salah |
| 403 | `AKSES_DITOLAK`, `KODE_GURU_SALAH` | Peran tidak sesuai |
| 404 | `TIDAK_DITEMUKAN`, `KODE_TIDAK_DITEMUKAN`, `RUTE_TIDAK_ADA` | Data atau alamat tidak ada |
| 409 | `EMAIL_TERDAFTAR`, `SUDAH_BERGABUNG`, `TES_SUDAH_DIKERJAKAN`, `PRETEST_BELUM_DIKERJAKAN`, `SUS_SUDAH_DIISI` | Bentrok dengan data yang ada |
| 429 | `TERLALU_BANYAK_PERCOBAAN` | Terlalu sering login/daftar |
| 500 | `KESALAHAN_SERVER` | Kesalahan di server |

## Daftar endpoint

| Metode | Alamat | Login | Kegunaan |
| --- | --- | --- | --- |
| GET | `/health` | | Cek server menyala |
| POST | `/auth/daftar` | | Daftar akun |
| POST | `/auth/masuk` | | Masuk |
| GET | `/auth/saya` | 🔒 | Data akun sendiri |
| GET | `/konten` | | Semua konten untuk cache offline |
| GET | `/konten/versi` | | Versi konten |
| GET | `/algoritma` | | Daftar algoritma |
| GET | `/algoritma/:slug` | | Materi lengkap |
| GET | `/algoritma/:slug/trace` | | Langkah visualisasi |
| GET | `/algoritma/:slug/tebak-langkah` | | Langkah + soal Tebak Langkah |
| GET | `/algoritma/:slug/kuis` | | Soal kuis latihan |
| POST | `/aktivitas` | 🔒 | Kirim atau sinkronkan aktivitas belajar |
| GET | `/aktivitas` | 🔒 | Riwayat aktivitas |
| GET | `/progres` | 🔒 | Poin, level, progres, lencana |
| GET | `/lencana` | | Daftar semua lencana |
| GET | `/kelas` | 🔒 | Kelas saya |
| POST | `/kelas` | 🔒 guru | Buat kelas |
| POST | `/kelas/gabung` | 🔒 siswa | Gabung dengan kode |
| GET | `/kelas/:id` | 🔒 | Detail kelas dan anggota |
| GET | `/kelas/:id/peringkat` | 🔒 | Papan peringkat |
| GET | `/kelas/:id/progres` | 🔒 guru | Progres semua siswa |
| DELETE | `/kelas/:id/anggota/:siswaId` | 🔒 guru | Keluarkan siswa |
| GET | `/evaluasi/tes` | 🔒 siswa | Soal pretest/posttest |
| POST | `/evaluasi/tes/:jenis` | 🔒 siswa | Kirim pretest atau posttest |
| GET | `/evaluasi/sus` | 🔒 | Pernyataan kuesioner SUS |
| POST | `/evaluasi/sus` | 🔒 | Kirim kuesioner SUS |
| GET | `/evaluasi/saya` | 🔒 | Hasil evaluasi sendiri |
| GET | `/evaluasi/ringkasan` | 🔒 guru | Rekap untuk laporan pengujian |

Nilai `slug`: `linear-search`, `binary-search`, `bubble-sort`, `selection-sort`.

---

## Akun

### POST /auth/daftar

```json
{
  "nama": "Alya Putri",
  "email": "alya@contoh.id",
  "kataSandi": "minimal8karakter",
  "peran": "siswa",
  "sekolah": "SMA Negeri 1 Contoh"
}
```

`peran` boleh `siswa` (bawaan) atau `guru`. Jika `KODE_DAFTAR_GURU` diisi di `.env`, akun guru wajib mengirim `"kodeGuru"` yang sama. `sekolah` boleh dikosongkan.

Respons `201`:

```json
{
  "data": {
    "token": "eyJhbGciOi...",
    "pengguna": { "id": 5, "nama": "Alya Putri", "email": "alya@contoh.id", "peran": "siswa", "sekolah": "SMA Negeri 1 Contoh", "dibuatPada": "2026-10-20T08:00:00.000Z" }
  }
}
```

### POST /auth/masuk

Body `{ "email": "...", "kataSandi": "..." }`. Respons sama dengan daftar.

### GET /auth/saya 🔒

Mengembalikan objek `pengguna`. Berguna untuk mengecek token yang tersimpan masih berlaku saat aplikasi dibuka.

---

## Konten belajar

### GET /konten

Satu permintaan berisi semua yang dibutuhkan aplikasi untuk berjalan offline: materi, pseudocode, contoh data, kuis, lencana, dan batas input.

```json
{
  "data": {
    "versi": "375a3add1182",
    "batasInput": { "minData": 3, "maksData": 10, "minNilai": -99, "maksNilai": 999, "maksSoal": 15 },
    "algoritma": [ { "slug": "linear-search", "nama": "Linear Search", "materi": [ ... ], "pseudocode": [ ... ], "contoh": { ... }, "kuis": [ ... ] } ],
    "lencana": [ ... ]
  }
}
```

Saran alur: simpan respons ini di AsyncStorage. Saat aplikasi dibuka dan ada internet, panggil `GET /konten/versi`. Unduh ulang `/konten` hanya jika versinya berbeda.

### GET /algoritma/:slug

```json
{
  "data": {
    "slug": "bubble-sort",
    "nama": "Bubble Sort",
    "kategori": "pengurutan",
    "urutan": 3,
    "ringkasan": "Mengurutkan data dengan membandingkan pasangan yang bersebelahan ...",
    "kompleksitas": { "terbaik": "O(n²)", "rataRata": "O(n²)", "terburuk": "O(n²)" },
    "materi": [{ "judul": "Pengertian", "isi": "..." }, { "judul": "Cara kerja", "isi": "1. ...\n2. ..." }],
    "pseudocode": ["untuk i dari 0 sampai n − 2:", "    untuk j dari 0 sampai n − 2 − i:", "..."],
    "contoh": { "data": [5, 1, 4, 2, 8] }
  }
}
```

`isi` materi berupa teks biasa; baris baru ditandai `\n`. Indentasi pseudocode memakai spasi, jadi tampilkan dengan font monospace.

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
        "nomor": 4,
        "aksi": "tukar",
        "baris": 4,
        "data": [2, 6, 9, 1],
        "sorot": { "aktif": [], "tukar": [0, 1], "terurut": [], "dilewati": [], "minimum": null, "tengah": null, "rentang": null, "ditemukan": null },
        "variabel": { "i": 0, "j": 0 },
        "keterangan": "6 > 2, jadi keduanya ditukar. Data menjadi [2, 6, 9, 1]."
      }
    ],
    "hasil": { "data": [1, 2, 6, 9], "jumlahPerbandingan": 6, "jumlahPenukaran": 4 }
  }
}
```

Setiap elemen `langkah` adalah satu "frame" animasi:

- `data`: isi array pada langkah itu. Gambar kartu sesuai isi ini.
- `baris`: nomor baris pseudocode yang sedang berjalan, mulai dari 1 (`null` jika tidak ada). Sorot baris ini.
- `variabel`: nilai variabel seperti `i`, `j`, `min`, `low`, `high`, `mid`, untuk panel variabel.
- `keterangan`: kalimat penjelasan di bawah animasi.
- `sorot`: indeks yang perlu diwarnai. Kuncinya selalu lengkap meskipun kosong.

| Kunci `sorot` | Isi | Saran warna |
| --- | --- | --- |
| `aktif` | indeks yang sedang dibandingkan | kuning |
| `tukar` | dua indeks yang baru ditukar | merah |
| `terurut` | indeks yang sudah di posisi akhir | hijau |
| `dilewati` | indeks yang sudah tidak mungkin berisi target | abu-abu |
| `minimum` | indeks minimum sementara (selection sort) | ungu |
| `tengah` | indeks mid (binary search) | biru |
| `rentang` | `[low, high]` rentang pencarian (binary search) | garis bawah |
| `ditemukan` | indeks tempat target ditemukan | hijau tebal |

Nilai `aksi` yang mungkin: `mulai`, `bandingkan`, `ditemukan`, `lanjut`, `tidak_ditemukan`, `tengah`, `geser_kanan`, `geser_kiri`, `putaran`, `tukar`, `tetap`, `putaran_selesai`, `minimum_baru`, `tetap_posisi`, `selesai`.

Binary search otomatis mengurutkan data yang belum terurut dan mengisi `catatan` dengan penjelasannya. Tampilkan `catatan` jika tidak `null`.

### GET /algoritma/:slug/tebak-langkah

Query sama dengan `/trace`, ditambah:

| Nama | Bawaan | Keterangan |
| --- | --- | --- |
| `jumlah` | 8 | Jumlah soal maksimal, 1–15 |
| `seed` | acak | Angka yang sama + data yang sama = soal yang sama |

Respons berisi semua isi `/trace`, ditambah `seed` dan `soal`:

```json
{
  "soal": [
    {
      "id": "s1",
      "jenis": "pindah_minimum",
      "tampilkanLangkah": 3,
      "ungkapLangkah": 4,
      "pertanyaan": "Minimum sementara saat ini data[0] = 29. Lalu data[1] = 10 diperiksa. Apakah minimum sementara pindah ke indeks 1?",
      "pilihan": ["Ya", "Tidak"],
      "jawaban": 0,
      "penjelasan": "10 < 29, jadi indeks 1 menjadi minimum sementara yang baru."
    }
  ]
}
```

`tampilkanLangkah` dan `ungkapLangkah` adalah **indeks array** `langkah` (mulai 0), bukan `nomor`.

Alur yang disarankan di aplikasi:

1. Putar langkah satu per satu.
2. Saat tiba di indeks `tampilkanLangkah` sebuah soal, hentikan animasi dan tampilkan pertanyaan.
3. Setelah siswa memilih, bandingkan dengan `jawaban`, tampilkan benar/salah dan `penjelasan`.
4. Lanjutkan animasi. Langkah di indeks `ungkapLangkah` memperlihatkan hasilnya.
5. Setelah selesai, kirim aktivitas `tebak_langkah` dengan jumlah benar dan total soal.

### GET /algoritma/:slug/kuis

```json
{
  "data": [
    { "id": "bb-2", "pertanyaan": "Data [6, 2, 9, 1]. ...", "pilihan": ["[2, 6, 1, 9]", "[1, 2, 6, 9]", "[2, 6, 9, 1]", "[2, 1, 6, 9]"], "kunci": 0, "pembahasan": "..." }
  ]
}
```

Kuis latihan sengaja dikirim beserta `kunci` dan `pembahasan` supaya bisa dikerjakan offline dan langsung memberi umpan balik. Server tetap menilai ulang jawabannya saat aktivitas `kuis` dikirim, jadi poin tidak bisa dicurangi.

---

## Aktivitas, poin, dan progres

### POST /aktivitas 🔒

Satu endpoint untuk dua keperluan: mengirim aktivitas langsung saat online, dan menyinkronkan aktivitas yang tersimpan saat offline. Kirim 1–50 aktivitas sekaligus.

```json
{
  "aktivitas": [
    { "clientId": "c0a8...", "jenis": "materi_selesai", "algoritma": "bubble-sort" },
    { "clientId": "c0a9...", "jenis": "visualisasi_selesai", "algoritma": "bubble-sort" },
    { "clientId": "c0aa...", "jenis": "tebak_langkah", "algoritma": "bubble-sort", "benar": 7, "total": 8, "durasiDetik": 95 },
    {
      "clientId": "c0ab...",
      "jenis": "kuis",
      "algoritma": "bubble-sort",
      "jawaban": [{ "soalId": "bb-1", "pilihan": 1 }, { "soalId": "bb-2", "pilihan": 0 }],
      "dilakukanPada": "2026-10-20T08:15:00+07:00"
    }
  ]
}
```

| Kolom | Wajib | Keterangan |
| --- | --- | --- |
| `clientId` | ya | ID unik buatan aplikasi, misalnya `Crypto.randomUUID()` dari `expo-crypto`. Buat saat aktivitas terjadi, bukan saat dikirim. |
| `jenis` | ya | `materi_selesai`, `visualisasi_selesai`, `tebak_langkah`, atau `kuis` |
| `algoritma` | ya | slug algoritma |
| `dilakukanPada` | tidak | Waktu aktivitas di HP (ISO 8601). Penting untuk aktivitas offline. |
| `durasiDetik` | tidak | Lama aktivitas |
| `benar`, `total` | tebak_langkah | `total` 1–15 |
| `jawaban` | kuis | Pilihan siswa per soal. Soal yang tidak dikirim dihitung salah. |

Respons:

```json
{
  "data": {
    "hasil": [
      { "clientId": "c0aa...", "jenis": "tebak_langkah", "algoritma": "bubble-sort", "status": "diterima", "poin": 14, "benar": 7, "total": 8, "skor": 88 }
    ],
    "poinDiperoleh": 14,
    "lencanaBaru": [{ "kode": "langkah-pertama", "nama": "Langkah Pertama", "deskripsi": "...", "ikon": "footsteps" }],
    "ringkasan": { "poin": 14, "level": { "...": "..." }, "jumlahDikuasai": 0, "algoritma": [ ... ], "lencana": [ ... ] }
  }
}
```

`status` per aktivitas:

- `diterima`: tercatat. Hapus dari antrean offline.
- `duplikat`: `clientId` ini sudah pernah tercatat. Hapus juga dari antrean.
- `ditolak`: ada `alasan`, misalnya algoritma tidak dikenal. Hapus dari antrean.

Hanya simpan ulang aktivitas jika permintaannya gagal di jaringan (tidak ada respons sama sekali). Karena `clientId` mencegah pencatatan ganda, mengirim ulang selalu aman.

Tampilkan `lencanaBaru` sebagai notifikasi "Lencana baru!". Jika ada `algoritmaDikuasai: true` di salah satu hasil, tampilkan ucapan selamat.

**Aturan poin** (bisa diubah di `src/config/gamifikasi.js`):

| Aktivitas | Poin |
| --- | --- |
| Materi selesai | 10, sekali per algoritma |
| Visualisasi selesai | 10, sekali per algoritma |
| Tebak Langkah | 2 per jawaban benar, bonus 5 jika semua benar (minimal 5 soal); paling banyak 50 per algoritma per hari |
| Kuis | 5 per tambahan jawaban benar dibanding skor terbaik sebelumnya |

Sebuah algoritma **dikuasai** jika skor kuis terbaik ≥ 80 dan akurasi Tebak Langkah terbaik ≥ 80% dalam satu sesi berisi minimal 5 soal.

Level: 1 Pemula (0), 2 Penjelajah (100), 3 Penelusur (250), 4 Ahli Algoritma (450), 5 Master Trace (700).

### GET /aktivitas 🔒

Riwayat aktivitas terbaru. Query `batas` (bawaan 50, maks 200).

### GET /progres 🔒

Isi sama dengan `ringkasan` pada respons `POST /aktivitas`:

```json
{
  "data": {
    "poin": 165,
    "level": { "level": 2, "nama": "Penjelajah", "poinMinimal": 100, "poinLevelBerikutnya": 250, "persenMenujuLevelBerikutnya": 43 },
    "jumlahDikuasai": 2,
    "algoritma": [
      {
        "slug": "bubble-sort",
        "nama": "Bubble Sort",
        "kategori": "pengurutan",
        "status": "belajar",
        "materiSelesai": true,
        "visualisasiSelesai": true,
        "tebakLangkah": { "sesi": 1, "benar": 5, "total": 8, "akurasiTerbaik": 63 },
        "kuis": { "percobaan": 1, "skorTerbaik": 60 },
        "dikuasai": false,
        "dikuasaiPada": null
      }
    ],
    "lencana": [{ "kode": "mata-elang", "nama": "Mata Elang", "deskripsi": "...", "ikon": "eye", "diperoleh": true, "diperolehPada": "2026-10-18T03:12:00.000Z" }]
  }
}
```

`status`: `belum` (belum ada aktivitas), `belajar`, atau `dikuasai`.

---

## Kelas

### POST /kelas 🔒 guru

Body `{ "nama": "X-1 Informatika" }`. Respons `201`:

```json
{ "data": { "id": 1, "nama": "X-1 Informatika", "kode": "K7MPQ2", "guru": { "id": 1, "nama": "Bu Rina" }, "jumlahSiswa": 0, "dibuatPada": "..." } }
```

Kode kelas 6 karakter tanpa 0, O, 1, dan I supaya tidak salah baca.

### POST /kelas/gabung 🔒 siswa

Body `{ "kode": "k7mpq2" }` (huruf kecil diterima). Respons `201` berisi data kelas.

### GET /kelas 🔒

Guru: kelas buatannya. Siswa: kelas yang diikuti.

### GET /kelas/:id 🔒

Detail kelas dan daftar `anggota`. Email anggota hanya terlihat oleh guru pemilik kelas.

### GET /kelas/:id/peringkat 🔒

Query `periode`: `semua` (bawaan) atau `minggu` (7 hari terakhir).

```json
{
  "data": {
    "kelas": { "id": 1, "nama": "X-1 Informatika" },
    "periode": "semua",
    "peringkat": [
      { "peringkat": 1, "id": 2, "nama": "Alya Putri", "poin": 165, "saya": false },
      { "peringkat": 2, "id": 3, "nama": "Bima Pratama", "poin": 47, "saya": true }
    ]
  }
}
```

Poin yang sama mendapat peringkat yang sama. `saya: true` menandai baris pengguna yang sedang login.

### GET /kelas/:id/progres 🔒 guru

Tabel progres semua siswa, untuk layar pemantauan guru:

```json
{
  "data": {
    "kelas": { "id": 1, "nama": "X-1 Informatika" },
    "algoritma": [{ "slug": "linear-search", "nama": "Linear Search" }],
    "rekap": [{ "slug": "linear-search", "nama": "Linear Search", "belum": 1, "belajar": 1, "dikuasai": 1 }],
    "siswa": [{ "id": 2, "nama": "Alya Putri", "poin": 165, "progres": [{ "slug": "linear-search", "status": "dikuasai", "...": "..." }] }]
  }
}
```

### DELETE /kelas/:id/anggota/:siswaId 🔒 guru

Respons `204` tanpa isi.

---

## Evaluasi (uji coba ke pengguna)

Bagian ini mendukung target UAS: tes singkat sebelum dan sesudah memakai aplikasi, serta kuesioner kegunaan.

### GET /evaluasi/tes 🔒 siswa

```json
{
  "data": {
    "sudahPretest": false,
    "sudahPosttest": false,
    "soal": [{ "id": "t-01", "algoritma": "linear-search", "pertanyaan": "...", "pilihan": ["2", "3", "4", "5"] }]
  }
}
```

Kunci jawaban tidak dikirim. Soal yang sama dipakai untuk pretest dan posttest.

### POST /evaluasi/tes/:jenis 🔒 siswa

`:jenis` adalah `pretest` atau `posttest`. Body `{ "jawaban": [{ "soalId": "t-01", "pilihan": 1 }] }`. Masing-masing hanya bisa dikerjakan sekali, dan posttest butuh pretest.

Setelah pretest, respons hanya berisi skor (pembahasan disembunyikan agar posttest tetap valid):

```json
{ "data": { "jenis": "pretest", "benar": 4, "total": 10, "skor": 40, "catatan": "Pembahasan soal akan ditampilkan setelah posttest." } }
```

Setelah posttest, respons berisi N-gain dan pembahasan:

```json
{
  "data": {
    "jenis": "posttest", "benar": 9, "total": 10, "skor": 90, "pretest": 40,
    "nGain": { "nilai": 0.83, "kategori": "tinggi" },
    "pembahasan": [{ "soalId": "t-01", "pertanyaan": "...", "pilihanKamu": 1, "kunci": 1, "benar": true, "pembahasan": "..." }]
  }
}
```

### GET /evaluasi/sus 🔒 dan POST /evaluasi/sus 🔒

`GET` mengembalikan 10 pernyataan dan skala 1–5. `POST` menerima `{ "jawaban": [5, 2, 4, 1, 4, 2, 5, 1, 4, 2] }` (urut sesuai nomor pernyataan) dan mengembalikan `{ "skor": 85, "kategori": "Dapat diterima" }`. Hanya bisa diisi sekali.

### GET /evaluasi/saya 🔒

Hasil pretest, posttest, N-gain, dan SUS milik sendiri (`null` jika belum).

### GET /evaluasi/ringkasan 🔒 guru

Query opsional `kelasId`. Tanpa `kelasId`, mencakup semua siswa di semua kelas milik guru.

```json
{
  "data": {
    "jumlahSiswa": 3,
    "pretest": { "jumlah": 2, "rataRata": 35 },
    "posttest": { "jumlah": 1, "rataRata": 90 },
    "nGain": { "jumlah": 1, "rataRata": 0.83, "kategori": "tinggi", "sebaran": { "tinggi": 1, "sedang": 0, "rendah": 0 } },
    "sus": { "jumlah": 1, "rataRata": 85, "kategori": "Dapat diterima" },
    "perSoal": [{ "soalId": "t-06", "algoritma": "bubble-sort", "persenBenarPretest": 0, "persenBenarPosttest": 100 }],
    "siswa": [{ "id": 2, "nama": "Alya Putri", "pretest": 40, "posttest": 90, "nGain": 0.83, "kategoriNGain": "tinggi", "sus": 85 }]
  }
}
```

Rumus yang dipakai:

- **N-gain** (Hake, 1998): `(posttest − pretest) / (100 − pretest)`. Tinggi ≥ 0,7; sedang 0,3–0,7; rendah < 0,3. Rata-rata dihitung dari N-gain tiap siswa.
- **SUS** (Brooke, 1996): butir ganjil `jawaban − 1`, butir genap `5 − jawaban`, jumlahnya dikali 2,5. Kategori mengikuti rentang Bangor dkk. (2008): ≥ 70 dapat diterima, 50–70 marginal, < 50 tidak dapat diterima.
