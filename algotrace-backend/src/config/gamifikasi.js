// Aturan poin, level, dan penguasaan materi.
// Semua poin dihitung di server dari aktivitas yang dikirim aplikasi,
// sehingga aplikasi tidak bisa menambah poin sendiri.

export const POIN = {
  materiSelesai: 10, // sekali per algoritma
  visualisasiSelesai: 10, // sekali per algoritma
  tebakPerBenar: 2, // setiap jawaban Tebak Langkah yang benar
  tebakBonusSempurna: 5, // semua benar dalam satu sesi (minimal MIN_SOAL_TEBAK soal)
  tebakBatasHarian: 50, // batas poin Tebak Langkah per algoritma per hari
  kuisPerBenar: 5, // hanya dari kenaikan jumlah benar dibanding skor terbaik sebelumnya
};

// Sesi Tebak Langkah dihitung untuk penguasaan dan bonus jika berisi minimal sekian soal.
export const MIN_SOAL_TEBAK = 5;

// Sebuah algoritma dianggap "dikuasai" jika kedua ambang ini tercapai.
export const AMBANG_DIKUASAI = {
  kuisSkor: 80, // skor kuis terbaik (0–100)
  tebakAkurasi: 80, // akurasi Tebak Langkah terbaik dalam satu sesi (persen)
};

export const LEVEL = [
  { level: 1, nama: 'Pemula', poinMinimal: 0 },
  { level: 2, nama: 'Penjelajah', poinMinimal: 100 },
  { level: 3, nama: 'Penelusur', poinMinimal: 250 },
  { level: 4, nama: 'Ahli Algoritma', poinMinimal: 450 },
  { level: 5, nama: 'Master Trace', poinMinimal: 700 },
];
