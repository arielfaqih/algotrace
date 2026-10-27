// Konten materi, template program, dan kuis Linear Search.
// Pseudocode diambil dari src/trace/ supaya materi dan visualisasi selalu sama.
export default {
  slug: 'linear-search',
  nama: 'Linear Search',
  kategori: 'pencarian',
  urutan: 1,
  deskripsiSingkat: "Pencarian berurutan satu per satu",
  ringkasan: 'Mencari target dengan memeriksa data satu per satu dari awal sampai target ditemukan atau data habis.',
  kompleksitas: { terbaik: 'O(1)', rataRata: 'O(n)', terburuk: 'O(n)' },
  contoh: { data: [7, 3, 9, 4, 6], target: 4 },
  ikon: "text-search", // nama ikon MaterialCommunityIcons
  estimasiMenit: 4,
  idenya: "Periksa data satu per satu dari depan. Berhenti saat nilainya sama dengan target, atau saat semua data sudah diperiksa.",
  prinsip: "Periksa Satu per Satu",
  tahukahKamu: "Saat mencari nama teman di daftar kontak yang belum diurutkan, kamu sebenarnya sedang melakukan linear search!",
  tipsKuis: "Ingat: indeks dimulai dari 0, jadi target di indeks 3 ditemukan setelah 4 perbandingan.",
  // Template program yang bisa langsung dijalankan (sudah diuji dengan Python 3 dan g++ -std=c++17).
  kode: {
    python: "def linear_search(data, target):\n    for i in range(len(data)):\n        if data[i] == target:\n            return i\n    return -1\n\n\ndata = [7, 3, 9, 4, 6]\nprint(linear_search(data, 4))  # 3\n",
    cpp: "#include <iostream>\n#include <vector>\nusing namespace std;\n\nint linearSearch(const vector<int>& data, int target) {\n    for (int i = 0; i < (int)data.size(); i++) {\n        if (data[i] == target) {\n            return i;\n        }\n    }\n    return -1;\n}\n\nint main() {\n    vector<int> data = {7, 3, 9, 4, 6};\n    cout << linearSearch(data, 4) << endl;  // 3\n    return 0;\n}\n",
  },
  materi: [
    {
      judul: 'Pengertian',
      isi: 'Linear search (pencarian linier atau sekuensial) mencari sebuah nilai dengan memeriksa data satu per satu, mulai dari elemen pertama, sampai nilai itu ditemukan atau semua data sudah diperiksa. Data tidak perlu terurut.',
    },
    {
      judul: 'Cara kerja',
      isi: '1. Mulai dari indeks 0.\n2. Bandingkan data pada indeks itu dengan target.\n3. Jika sama, pencarian selesai dan hasilnya adalah indeks tersebut.\n4. Jika berbeda, pindah ke indeks berikutnya lalu ulangi langkah 2.\n5. Jika semua data sudah diperiksa dan target tidak ada, hasilnya −1.',
    },
    {
      judul: 'Contoh',
      isi: 'Data [7, 3, 9, 4, 6], target 4. Indeks 0 berisi 7 (bukan), indeks 1 berisi 3 (bukan), indeks 2 berisi 9 (bukan), indeks 3 berisi 4 (cocok). Target ditemukan di indeks 3 setelah 4 kali perbandingan.',
    },
    {
      judul: 'Kapan dipakai',
      isi: 'Cocok untuk data yang sedikit atau belum terurut. Pada kasus terburuk, yaitu target ada di akhir atau tidak ada sama sekali, semua n data diperiksa. Karena itu waktunya sebanding dengan n, ditulis O(n).',
    },
    {
      judul: 'Kesalahan umum',
      isi: 'Menganggap indeks sama dengan banyaknya perbandingan. Karena indeks dimulai dari 0, target di indeks 3 ditemukan setelah 4 perbandingan.',
    },
  ],
  kuis: [
    {
      id: 'ls-1',
      pertanyaan: 'Apa syarat data agar linear search dapat digunakan?',
      pilihan: ['Data harus terurut naik', 'Data harus terurut turun', 'Data tidak harus terurut', 'Data harus berupa bilangan genap'],
      kunci: 2,
      pembahasan: 'Linear search memeriksa data satu per satu, sehingga dapat bekerja pada data yang terurut maupun tidak.',
    },
    {
      id: 'ls-2',
      pertanyaan: 'Data [12, 7, 19, 4, 15] dan target 4. Pada indeks berapa target ditemukan?',
      pilihan: ['Indeks 2', 'Indeks 3', 'Indeks 4', 'Tidak ditemukan'],
      kunci: 1,
      pembahasan: 'data[3] = 4. Ingat bahwa indeks dimulai dari 0.',
    },
    {
      id: 'ls-3',
      pertanyaan: 'Pada data [12, 7, 19, 4, 15] dengan target 4, berapa kali perbandingan dilakukan sampai pencarian berhenti?',
      pilihan: ['3', '4', '5', '1'],
      kunci: 1,
      pembahasan: 'Indeks 0, 1, 2, dan 3 diperiksa, jadi ada 4 perbandingan. Banyaknya perbandingan = indeks + 1.',
    },
    {
      id: 'ls-4',
      pertanyaan: 'Data [8, 3, 5, 1] dan target 9. Apa hasil linear search?',
      pilihan: ['Indeks 3', 'Indeks 4', '−1, karena target tidak ditemukan', '0'],
      kunci: 2,
      pembahasan: 'Keempat data diperiksa dan tidak ada yang bernilai 9, jadi hasilnya −1.',
    },
    {
      id: 'ls-5',
      pertanyaan: 'Pada data berisi 100 elemen, berapa perbandingan paling banyak yang dilakukan linear search?',
      pilihan: ['1', '7', '50', '100'],
      kunci: 3,
      pembahasan: 'Kasus terburuk terjadi saat target ada di akhir atau tidak ada, sehingga semua 100 data diperiksa.',
    },
  ],
};
