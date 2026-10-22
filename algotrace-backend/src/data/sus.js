// System Usability Scale (SUS), 10 pernyataan, skala 1 (sangat tidak setuju) sampai 5 (sangat setuju).
// Diterjemahkan dari instrumen SUS (Brooke, 1996). Pernyataan bernomor ganjil bernada positif,
// pernyataan bernomor genap bernada negatif. Cara menghitung skor ada di src/services/evaluasi.js.
export const SKALA_SUS = [
  { nilai: 1, label: 'Sangat tidak setuju' },
  { nilai: 2, label: 'Tidak setuju' },
  { nilai: 3, label: 'Netral' },
  { nilai: 4, label: 'Setuju' },
  { nilai: 5, label: 'Sangat setuju' },
];

export const PERNYATAAN_SUS = [
  'Saya rasa saya akan sering menggunakan aplikasi ini.',
  'Saya merasa aplikasi ini terlalu rumit.',
  'Saya merasa aplikasi ini mudah digunakan.',
  'Saya rasa saya butuh bantuan orang lain untuk bisa menggunakan aplikasi ini.',
  'Saya merasa fitur-fitur dalam aplikasi ini terpadu dengan baik.',
  'Saya merasa banyak hal yang tidak konsisten dalam aplikasi ini.',
  'Saya rasa kebanyakan orang akan cepat belajar menggunakan aplikasi ini.',
  'Saya merasa aplikasi ini merepotkan untuk digunakan.',
  'Saya merasa percaya diri saat menggunakan aplikasi ini.',
  'Saya perlu mempelajari banyak hal sebelum bisa menggunakan aplikasi ini.',
];
