# AlgoTrace Mobile

Aplikasi React Native (Expo) untuk **memvisualisasikan dan melatih penelusuran algoritma** langkah demi langkah: linear search, binary search, bubble sort, dan selection sort. Tampilan dibangun dari desain tim UI/UX.

- **Tanpa akun.** Cukup isi nama panggilan. Semua data tersimpan di HP dan aplikasi berjalan penuh tanpa internet.
- **Akun opsional.** Dari layar Profil, progres bisa dicadangkan ke backend dan dipulihkan di HP lain.

## Isi aplikasi

| Layar | Isi |
| --- | --- |
| Sambutan | Isi nama panggilan, dengan demo bubble sort yang berjalan sendiri |
| Beranda | Sapaan, level dan XP, streak, kartu "Sedang Berjalan", Peta Algoritma, Tantangan Kilat, tips harian |
| Materi | Target mingguan, filter Pencarian/Pengurutan, kartu algoritma dengan status |
| Detail materi | Idenya, contoh data yang bisa diketuk, pseudocode + **template program Python dan C++**, Tahukah Kamu, penjelasan lengkap |
| Visualisasi | Langkah demi langkah dengan animasi, baris pseudocode aktif, nilai variabel, Maju/Mundur/Putar, kecepatan 1x–2x, **ubah data sendiri** |
| Tebak Langkah | Tebak langkah berikutnya (5 soal dari data acak), petunjuk, umpan balik "Tepat Sekali!"/"Belum tepat", logika penelusuran |
| Kuis | Pilih topik, 5 soal per algoritma, umpan balik dan pembahasan |
| Hasil | Skor, XP, kenaikan level, rincian jawaban, pop-up Lencana Baru |
| Progres | Level, akurasi, streak, rekomendasi, progres per algoritma, 8 lencana (tampilan kosong dan terisi) |
| Notifikasi | Lencana baru dan kenaikan level |
| Profil | Ubah nama, akun opsional, alamat server, hapus data |
| Keadaan khusus | Memuat (kerangka), "Data belum bisa dimuat", dan berbagai keadaan kosong |

## Prasyarat

- **Node.js 22 LTS** atau lebih baru.
- **Expo Go** versi terbaru di HP (Play Store / App Store). Proyek ini memakai **Expo SDK 58**, jadi Expo Go harus versi yang mendukung SDK 58.

## Menjalankan

1. Buka folder `algotrace-mobile` di VS Code, lalu buka terminal (**Terminal → New Terminal**).
2. Pasang dependensi:

   ```bash
   npm install
   ```

3. Nyalakan server pengembangan:

   ```bash
   npx expo start
   ```

4. Pindai kode QR yang muncul di terminal dengan aplikasi **Expo Go** (Android) atau kamera (iPhone). HP dan laptop harus di Wi-Fi yang sama.

   Pilihan lain: tekan `a` untuk emulator Android, atau `w` untuk membuka di browser.

Jika Wi-Fi kampus memblokir koneksi, jalankan `npx expo start --tunnel`.

## Menghubungkan ke backend (opsional)

1. Jalankan backend (lihat README di folder `algotrace-backend`). Terminal backend menampilkan alamat seperti `http://192.168.1.10:3000/api`.
2. Di aplikasi, buka **Profil → Server**, isi `192.168.1.10:3000`, lalu tekan **Simpan & Tes Koneksi**.
3. Di bagian **Cadangkan progres**, buat akun atau masuk. Akun demo: `demo@algotrace.id` / `demo12345`.

Alamat bawaan juga bisa diatur lewat file `.env` (salin dari `.env.example`) dengan `EXPO_PUBLIC_API_URL`.

Setelah terhubung:

- Aktivitas yang dikerjakan saat offline otomatis terkirim begitu ada koneksi.
- Masuk di HP lain akan memulihkan seluruh riwayat.
- Materi baru dari server terunduh otomatis.

## Struktur folder

```
algotrace-mobile/
├── src/
│   ├── app/                   Layar (Expo Router: setiap file = satu layar)
│   │   ├── _layout.tsx        Font, memuat data dari HP, navigasi utama
│   │   ├── sambutan.tsx       Isi nama panggilan
│   │   ├── (tabs)/            Beranda (index), Materi, Kuis, Progres
│   │   ├── materi/[slug].tsx  Detail materi
│   │   ├── visualisasi/[slug].tsx
│   │   ├── tebak/[slug].tsx   Tebak Langkah dan Tantangan Kilat (/tebak/acak?mode=kilat)
│   │   ├── kuis/[slug].tsx
│   │   ├── hasil.tsx, profil.tsx, notifikasi.tsx
│   ├── components/            Komponen tampilan (kartu, chip, tombol, baris data, panel kode, dll.)
│   ├── store/
│   │   ├── aplikasi.ts        State utama: profil, aktivitas, progres, akun, sinkronisasi
│   │   ├── api.ts             Pemanggil backend
│   │   ├── penyimpanan.ts     Penyimpanan di HP (AsyncStorage)
│   │   └── sesi.ts            Hasil sesi terakhir untuk layar Hasil
│   ├── lib/                   Tipe data dan fungsi bantu
│   ├── theme/index.ts         Token desain: warna, font, radius (diambil dari file desain)
│   └── shared/                ⚑ Modul bersama dengan backend (jangan diubah di sini)
├── assets/
│   ├── images/                Logo, lencana, ilustrasi (PNG @1x/@2x/@3x), ikon aplikasi, splash
│   └── sumber-svg/            File SVG asli dari tim UI/UX
└── scripts/salin-shared.js    Menyalin src/shared dari backend
```

### Folder `src/shared`

Folder ini berisi mesin tracing, aturan poin, dan konten. Isinya **sama persis** dengan `algotrace-backend/src/shared`, sehingga visualisasi, soal, dan poin di HP sama dengan yang dihitung server.

Ubah file-file ini **di backend**, jalankan `npm test` di sana, lalu salin ke aplikasi dengan:

```bash
npm run salin-shared
```

Skrip ini menganggap folder `algotrace-backend` berada di samping `algotrace-mobile`.

## Cara kerja data

1. **Saat dibuka:** profil, riwayat aktivitas, sesi terakhir, dan akun dibaca dari AsyncStorage.
2. **Saat belajar:** setiap aktivitas (materi selesai, visualisasi selesai, sesi Tebak Langkah, kuis) dicatat dengan ID unik.
3. **Menghitung progres:** poin, level, streak, lencana, dan status per algoritma dihitung ulang dari riwayat itu dengan `src/shared/gamifikasi`.
4. **Jika akun terhubung:** aktivitas yang belum terkirim dikirim ke backend. Server menghitung dengan modul yang sama, jadi hasilnya cocok.

Aturan poin ada di `src/shared/gamifikasi/aturan.js`:

- Materi atau visualisasi selesai: +10 XP (sekali per algoritma).
- Tebak Langkah: +10 XP per jawaban benar, bonus +10 jika semua benar; paling banyak 100 XP per algoritma per hari.
- Kuis: +10 XP per tambahan jawaban benar dibanding skor terbaik.
- Level 3 dicapai di 200 XP.

## Mengganti logo dan ikon

Logo, lencana, dan ilustrasi sudah memakai file dari tim UI/UX. File SVG aslinya ada di `assets/sumber-svg/`. Aplikasi memakai versi PNG-nya agar tampil sama di semua HP (font Poppins/Inter di dalam SVG sudah ikut tergambar).

### Gambar di dalam aplikasi

Setiap gambar punya tiga ukuran. React Native memilih yang sesuai kepadatan layar HP, sehingga gambar tetap tajam (HD):

```
logo.png       96×96     (layar biasa)
logo@2x.png    192×192   (layar 2x)
logo@3x.png    288×288   (layar 3x, kebanyakan HP sekarang)
```

| File di `assets/images/` | Dipakai di |
| --- | --- |
| `logo.png` | Header tab dan layar memuat (`Logo` di `src/components/Logo.tsx`) |
| `logo-lengkap.png` | Layar sambutan (`LogoLengkap`). Ruang kosong di kanan SVG dipotong agar logo pas di tengah |
| `lencana/*.png` | Kartu lencana di Progres, pop-up Lencana Baru, dan Notifikasi (`src/components/Lencana.tsx`) |
| `ilustrasi/kartu-kosong.png` | Progres saat belum ada aktivitas |
| `ilustrasi/kartu-tukar.png` | Belum dipakai, siap jika dibutuhkan |

Desain baru berisi 4 gambar lencana, sedangkan aplikasi punya 8 lencana. Pasangannya diatur di `src/components/Lencana.tsx`:

| Gambar dari desain | Lencana di aplikasi |
| --- | --- |
| Langkah Pertama (bendera) | Langkah Pertama |
| Master Linear (kaca pembesar) | Ahli Pencarian |
| Raja Sortir (mahkota dan batang) | Ahli Pengurutan |
| Streak 7 Hari (api) | Rajin Berlatih |

Empat lencana lainnya (Pembaca Tekun, Mata Elang, Nilai Sempurna, Master AlgoTrace) tetap memakai ikon. Jika tim UI/UX menambah gambar, simpan PNG-nya di `assets/images/lencana/`, lalu tambahkan satu baris di `GAMBAR_LENCANA`.

**Mengganti atau menambah gambar:** ekspor dari Figma dalam tiga ukuran (1x, 2x, 3x) dengan nama `nama.png`, `nama@2x.png`, dan `nama@3x.png`. Simpan dengan nama yang sama untuk menimpa gambar lama, lalu jalankan `npx expo start -c`.

Catatan: versi web (`npm run web`) selalu memakai file 1x, karena begitulah cara Expo menyajikan gambar di web. Di Android dan iOS, ukuran 2x/3x dipilih otomatis.

### Ikon aplikasi dan splash

Semua dibuat dari `logo-algotrace-mark.svg` dalam ukuran 1024×1024:

| File | Isi |
| --- | --- |
| `icon.png` | Logo penuh sampai tepi, tanpa transparansi (iOS memberi sudut membulat sendiri) |
| `android-icon-foreground.png` | Kartu dan panah saja, di dalam zona aman ikon adaptif. Latar biru `#3F51B5` diatur di `app.json` |
| `android-icon-monochrome.png` | Versi satu warna untuk ikon bertema Android 13+ |
| `splash-icon.png` | Logo dengan sudut membulat |
| `favicon.png` | Logo untuk versi web (192×192) |

Ikon aplikasi baru terlihat setelah build ulang (`eas build` atau `npx expo run:android`). Expo Go selalu memakai ikon Expo Go.

### Ikon kecil

Ikon kecil di tombol dan kartu memakai MaterialCommunityIcons lewat `src/components/Ikon.tsx`. Daftar nama ikon ada di [icons.expo.fyi](https://icons.expo.fyi).

## Perbedaan kecil dengan desain

Beberapa hal di desain disesuaikan agar konsisten dan berfungsi:

- **Lencana:** nama lencana di desain berbeda antara layar Progres kosong dan terisi. Aplikasi memakai 8 lencana dari konten bersama, dengan tampilan kartu dari desain.
- **Selection Sort "TERKUNCI":** tidak ada materi yang dikunci.
- **Layar soal kuis, Profil, dan Notifikasi** belum ada di desain. Ketiganya dibuat dengan gaya yang sama.
- **Template program, tombol "Ubah Data", dan variabel di panel pseudocode** adalah tambahan.

## Skrip npm

| Perintah | Fungsi |
| --- | --- |
| `npx expo start` | Menjalankan aplikasi (Expo Go, emulator, atau browser) |
| `npm run web` | Langsung membuka di browser |
| `npm run typecheck` | Memeriksa tipe TypeScript |
| `npm run lint` | Memeriksa kode dengan ESLint |
| `npm run salin-shared` | Menyalin modul bersama dari backend |

## Masalah umum

| Masalah | Solusi |
| --- | --- |
| Expo Go menolak proyek ("SDK tidak didukung") | Perbarui Expo Go ke versi terbaru dari Play Store / App Store |
| QR tidak bisa dibuka / waktu habis | Pastikan satu Wi-Fi, atau jalankan `npx expo start --tunnel` |
| "Tidak bisa terhubung ke server" di Profil | Backend harus menyala, alamat sesuai yang tercetak di terminal backend, dan Windows Firewall mengizinkan Node.js |
| Tampilan tidak berubah setelah edit | Tekan `r` di terminal Expo untuk memuat ulang, atau `npx expo start -c` untuk menghapus cache |
| Ingin mengulang dari layar sambutan | Profil → Hapus Semua Data |
