// Aturan poin (XP), level, dan penguasaan materi.
// Dipakai aplikasi (dihitung di HP) dan backend (dihitung ulang di server),
// sehingga keduanya selalu memberi angka yang sama.

export const POIN = {
  materiSelesai: 10, // sekali per algoritma
  visualisasiSelesai: 10, // sekali per algoritma
  perJawabanBenar: 10, // Tebak Langkah: setiap jawaban benar. Kuis: setiap tambahan benar dibanding skor terbaik.
  bonusSempurna: 10, // Tebak Langkah: semua benar dalam satu sesi (minimal MIN_SOAL_TEBAK soal)
  batasHarianTebak: 100, // batas poin Tebak Langkah per algoritma per hari
};

// Sesi Tebak Langkah dihitung untuk penguasaan dan bonus jika berisi minimal sekian soal.
// Tantangan Kilat (3 soal) tetap memberi poin, tetapi tidak dihitung untuk penguasaan.
export const MIN_SOAL_TEBAK = 5;

// Sebuah algoritma dianggap "dikuasai" jika kedua ambang ini tercapai.
export const AMBANG_DIKUASAI = {
  kuisSkor: 80, // skor kuis terbaik (0–100)
  tebakAkurasi: 80, // akurasi Tebak Langkah terbaik dalam satu sesi (persen)
};

// Lima tahap per algoritma: materi, visualisasi, Tebak Langkah, kuis, dikuasai (masing-masing 20%).
export const JUMLAH_TAHAP = 5;

export const LEVEL = [
  { level: 1, nama: 'Pemula', poinMinimal: 0 },
  { level: 2, nama: 'Penjelajah', poinMinimal: 100 },
  { level: 3, nama: 'Penelusur', poinMinimal: 200 },
  { level: 4, nama: 'Ahli Algoritma', poinMinimal: 350 },
  { level: 5, nama: 'Master Trace', poinMinimal: 550 },
];
