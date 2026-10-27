// Konten materi, template program, dan kuis Binary Search.
export default {
  slug: 'binary-search',
  nama: 'Binary Search',
  kategori: 'pencarian',
  urutan: 2,
  deskripsiSingkat: "Bagi dua ruang pencarian terurut",
  ringkasan: 'Mencari target pada data terurut dengan membagi dua rentang pencarian di setiap langkah.',
  kompleksitas: { terbaik: 'O(1)', rataRata: 'O(log n)', terburuk: 'O(log n)' },
  contoh: { data: [2, 5, 8, 12, 16, 23, 38], target: 23 },
  ikon: "call-split", // nama ikon MaterialCommunityIcons
  estimasiMenit: 5,
  idenya: "Lihat nilai di tengah data yang sudah terurut. Jika target lebih besar, buang separuh kiri; jika lebih kecil, buang separuh kanan. Ulangi sampai ketemu.",
  prinsip: "Bagi Dua Rentang",
  tahukahKamu: "Untuk mencari satu nama di antara 1 juta data terurut, binary search cukup sekitar 20 kali perbandingan.",
  tipsKuis: "Hitung mid dengan (low + high) div 2, lalu bulatkan ke bawah. Jangan lupa +1 atau −1 saat menggeser low dan high.",
  // Template program yang bisa langsung dijalankan (sudah diuji dengan Python 3 dan g++ -std=c++17).
  kode: {
    python: "def binary_search(data, target):\n    low = 0\n    high = len(data) - 1\n    while low <= high:\n        mid = (low + high) // 2\n        if data[mid] == target:\n            return mid\n        if data[mid] < target:\n            low = mid + 1\n        else:\n            high = mid - 1\n    return -1\n\n\ndata = [2, 5, 8, 12, 16, 23, 38]\nprint(binary_search(data, 23))  # 5\n",
    cpp: "#include <iostream>\n#include <vector>\nusing namespace std;\n\nint binarySearch(const vector<int>& data, int target) {\n    int low = 0;\n    int high = (int)data.size() - 1;\n    while (low <= high) {\n        int mid = (low + high) / 2;\n        if (data[mid] == target) {\n            return mid;\n        }\n        if (data[mid] < target) {\n            low = mid + 1;\n        } else {\n            high = mid - 1;\n        }\n    }\n    return -1;\n}\n\nint main() {\n    vector<int> data = {2, 5, 8, 12, 16, 23, 38};\n    cout << binarySearch(data, 23) << endl;  // 5\n    return 0;\n}\n",
  },
  materi: [
    {
      judul: 'Pengertian',
      isi: 'Binary search (pencarian biner) mencari target pada data yang sudah terurut dengan membagi rentang pencarian menjadi dua di setiap langkah. Syarat utamanya: data harus terurut.',
    },
    {
      judul: 'Cara kerja',
      isi: '1. Tetapkan low = 0 dan high = n − 1.\n2. Hitung mid = (low + high) div 2. Operasi div adalah pembagian bilangan bulat yang dibulatkan ke bawah.\n3. Jika data[mid] sama dengan target, pencarian selesai.\n4. Jika data[mid] lebih kecil dari target, target pasti di kanan: low = mid + 1.\n5. Jika data[mid] lebih besar dari target, target pasti di kiri: high = mid − 1.\n6. Ulangi selama low ≤ high. Jika low sudah melewati high, target tidak ada.',
    },
    {
      judul: 'Contoh',
      isi: 'Data [2, 5, 8, 12, 16, 23, 38], target 23. Langkah 1: low = 0, high = 6, mid = 3. data[3] = 12 < 23, jadi low = 4. Langkah 2: mid = (4 + 6) div 2 = 5, dan data[5] = 23. Target ditemukan di indeks 5 dengan 2 perbandingan, sedangkan linear search butuh 6.',
    },
    {
      judul: 'Kapan dipakai',
      isi: 'Sangat cepat untuk data besar yang terurut. Setiap langkah membuang separuh data, sehingga 1.000 data cukup diperiksa paling banyak 10 kali. Waktunya ditulis O(log n). Jika data belum terurut, data harus diurutkan dulu.',
    },
    {
      judul: 'Kesalahan umum',
      isi: 'Lupa membulatkan mid ke bawah, lupa menambah atau mengurangi 1 saat menggeser low dan high, atau memakai binary search pada data yang belum terurut.',
    },
  ],
  kuis: [
    {
      id: 'bs-1',
      pertanyaan: 'Apa syarat utama binary search?',
      pilihan: ['Data harus terurut', 'Jumlah data harus genap', 'Target harus berada di tengah', 'Data tidak boleh berisi angka negatif'],
      kunci: 0,
      pembahasan: 'Binary search membuang separuh data berdasarkan perbandingan dengan data[mid]. Itu hanya benar jika data terurut.',
    },
    {
      id: 'bs-2',
      pertanyaan: 'Pada data [3, 8, 11, 15, 20, 27, 31] dengan low = 0 dan high = 6, berapa indeks mid pertama?',
      pilihan: ['Indeks 2', 'Indeks 3', 'Indeks 4', 'Indeks 6'],
      kunci: 1,
      pembahasan: 'mid = (0 + 6) div 2 = 3.',
    },
    {
      id: 'bs-3',
      pertanyaan: 'Data [3, 8, 11, 15, 20, 27, 31], target 27. Pada langkah pertama, data[mid] = 15. Apa langkah berikutnya?',
      pilihan: ['high = mid − 1', 'low = mid + 1', 'Pencarian berhenti', 'mid = mid + 1'],
      kunci: 1,
      pembahasan: '15 < 27, jadi target ada di kanan mid. Rentang digeser dengan low = mid + 1 = 4.',
    },
    {
      id: 'bs-4',
      pertanyaan: 'Masih dengan data [3, 8, 11, 15, 20, 27, 31] dan target 27. Setelah low = 4 dan high = 6, berapa indeks mid berikutnya?',
      pilihan: ['Indeks 4', 'Indeks 5', 'Indeks 6', 'Indeks 7'],
      kunci: 1,
      pembahasan: '(4 + 6) div 2 = 5, dan data[5] = 27 sama dengan target, sehingga target ditemukan di indeks 5.',
    },
    {
      id: 'bs-5',
      pertanyaan: 'Untuk 1.000 data terurut, berapa perbandingan paling banyak yang dibutuhkan binary search?',
      pilihan: ['Sekitar 10', 'Sekitar 100', 'Sekitar 500', '1.000'],
      kunci: 0,
      pembahasan: 'Setiap perbandingan membuang separuh data: 1.000 → 500 → 250 → 125 → 62 → 31 → 15 → 7 → 3 → 1. Paling banyak sekitar 10 perbandingan.',
    },
  ],
};
