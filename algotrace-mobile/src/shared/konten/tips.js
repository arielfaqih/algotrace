// Tips tracing yang ditampilkan bergantian setiap hari, dan kutipan di layar memuat.
export const TIPS = [
  'Tulis nilai tiap variabel di secarik kertas saat menelusuri (dry-run), supaya perubahan indeks tidak membingungkan.',
  'Perhatikan nilai variabel i dan j pada perulangan bersarang. Perulangan dalam selalu selesai lebih dulu.',
  'Sebelum menjalankan binary search, pastikan datanya sudah terurut.',
  'Indeks dimulai dari 0. Data berisi n elemen punya indeks terakhir n − 1.',
  'Mulailah dari Linear Search untuk memahami tracing langkah demi langkah sebelum masuk ke Binary Search.',
  'Pada bubble sort, setiap akhir putaran ada satu nilai terbesar yang sudah pasti di posisi akhirnya.',
  'Pada selection sort, penukaran hanya terjadi sekali di akhir setiap putaran.',
  'Coba ubah data contoh di layar visualisasi, lalu tebak hasilnya sebelum menekan Putar.',
  'Hitung banyaknya perbandingan untuk membandingkan kecepatan dua algoritma pada data yang sama.',
  'Kalau bingung, kembali satu langkah dengan tombol Mundur dan baca keterangannya pelan-pelan.',
];

export const KUTIPAN = [
  'Tracing variabel langkah demi langkah adalah kunci memahami algoritma.',
  'Algoritma yang baik dimulai dari langkah yang jelas.',
  'Satu langkah kecil yang dipahami lebih baik daripada sepuluh langkah yang dihafal.',
];

/** Tips untuk hari tertentu (berganti setiap hari, sama sepanjang hari itu). */
export function tipsHariIni(tanggal = new Date()) {
  const awalTahun = new Date(tanggal.getFullYear(), 0, 0);
  const hariKe = Math.floor((tanggal - awalTahun) / (24 * 60 * 60 * 1000));
  return TIPS[hariKe % TIPS.length];
}
