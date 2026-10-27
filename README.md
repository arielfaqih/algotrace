# AlgoTrace

Aplikasi mobile untuk memvisualisasikan dan melatih penelusuran (tracing) algoritma, Tugas Besar IK300 Mobile Programming.

```
algotrace/
├── algotrace-mobile/    Aplikasi React Native (Expo SDK 58), dibangun dari desain UI/UX
└── algotrace-backend/   REST API Node.js + Express + SQLite (opsional)
```

Kedua folder harus tetap **berdampingan**, karena keduanya memakai modul bersama yang sama (`src/shared`): mesin tracing, aturan poin, dan konten.

## Mulai cepat

**Aplikasi saja (tanpa server):**

```bash
cd algotrace-mobile
npm install
npx expo start
```

Pindai QR dengan Expo Go. Aplikasi langsung bisa dipakai penuh.

**Dengan backend (untuk akun opsional dan pembaruan materi):**

```bash
cd algotrace-backend
npm install
cp .env.example .env        # Windows: Copy-Item .env.example .env
npm run db:setup
npm run dev
```

Lalu di aplikasi buka **Profil → Server** dan isi alamat yang tercetak di terminal backend.

Panduan lengkap ada di README masing-masing folder.
