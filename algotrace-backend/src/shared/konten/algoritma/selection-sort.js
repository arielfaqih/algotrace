// Konten materi, template program, dan kuis Selection Sort.
export default {
  slug: 'selection-sort',
  nama: 'Selection Sort',
  kategori: 'pengurutan',
  urutan: 4,
  deskripsiSingkat: "Cari nilai terkecil lalu pindahkan",
  ringkasan: 'Mengurutkan data dengan memilih nilai terkecil dari bagian yang belum terurut, lalu memindahkannya ke depan.',
  kompleksitas: { terbaik: 'O(n²)', rataRata: 'O(n²)', terburuk: 'O(n²)' },
  contoh: { data: [64, 25, 12, 22, 11] },
  ikon: "format-list-numbered", // nama ikon MaterialCommunityIcons
  estimasiMenit: 5,
  idenya: "Cari nilai terkecil dari bagian yang belum terurut, lalu tukar ke posisi paling depan bagian itu. Ulangi untuk sisa data.",
  prinsip: "Pilih yang Terkecil",
  tahukahKamu: "Selection sort paling banyak hanya melakukan n − 1 penukaran, sehingga cocok jika memindahkan data memakan banyak biaya.",
  tipsKuis: "Penukaran hanya terjadi sekali di akhir setiap putaran, bukan setiap kali menemukan nilai yang lebih kecil.",
  // Template program yang bisa langsung dijalankan (sudah diuji dengan Python 3 dan g++ -std=c++17).
  kode: {
    python: "def selection_sort(data):\n    n = len(data)\n    for i in range(n - 1):\n        min_idx = i\n        for j in range(i + 1, n):\n            if data[j] < data[min_idx]:\n                min_idx = j\n        data[i], data[min_idx] = data[min_idx], data[i]\n    return data\n\n\ndata = [64, 25, 12, 22, 11]\nprint(selection_sort(data))  # [11, 12, 22, 25, 64]\n",
    cpp: "#include <iostream>\n#include <vector>\nusing namespace std;\n\nvoid selectionSort(vector<int>& data) {\n    int n = data.size();\n    for (int i = 0; i < n - 1; i++) {\n        int minIdx = i;\n        for (int j = i + 1; j < n; j++) {\n            if (data[j] < data[minIdx]) {\n                minIdx = j;\n            }\n        }\n        swap(data[i], data[minIdx]);\n    }\n}\n\nint main() {\n    vector<int> data = {64, 25, 12, 22, 11};\n    selectionSort(data);\n    for (int x : data) cout << x << \" \";  // 11 12 22 25 64\n    cout << endl;\n    return 0;\n}\n",
  },
  materi: [
    {
      judul: 'Pengertian',
      isi: 'Selection sort mengurutkan data dengan memilih (select) nilai terkecil dari bagian yang belum terurut, lalu menukarnya ke posisi paling depan bagian tersebut.',
    },
    {
      judul: 'Cara kerja',
      isi: '1. Anggap data[i] sebagai minimum sementara, mulai dari i = 0.\n2. Periksa data[i + 1] sampai data terakhir. Jika ada yang lebih kecil, catat indeksnya sebagai minimum baru.\n3. Setelah semua diperiksa, tukar data[i] dengan data minimum.\n4. Sekarang data[i] sudah di posisi akhir. Naikkan i dan ulangi sampai i = n − 2.',
    },
    {
      judul: 'Contoh',
      isi: 'Data [64, 25, 12, 22, 11]. Putaran 1: minimum 11 ditukar dengan 64, menjadi [11, 25, 12, 22, 64]. Putaran 2: minimum 12 ditukar dengan 25, menjadi [11, 12, 25, 22, 64]. Putaran 3: minimum 22 ditukar dengan 25, menjadi [11, 12, 22, 25, 64]. Putaran 4: 25 sudah minimum, tidak ada penukaran.',
    },
    {
      judul: 'Kapan dipakai',
      isi: 'Selection sort selalu melakukan n(n − 1)/2 perbandingan, ditulis O(n²), tetapi paling banyak hanya n − 1 penukaran. Karena itu selection sort berguna jika menukar data memakan biaya besar.',
    },
    {
      judul: 'Kesalahan umum',
      isi: 'Menukar setiap kali menemukan nilai yang lebih kecil. Pada selection sort, penukaran hanya dilakukan sekali di akhir setiap putaran.',
    },
  ],
  kuis: [
    {
      id: 'ss-1',
      pertanyaan: 'Pada setiap putaran selection sort (urut naik), nilai apa yang dicari dari bagian yang belum terurut?',
      pilihan: ['Nilai terbesar', 'Nilai terkecil', 'Nilai tengah', 'Nilai pertama'],
      kunci: 1,
      pembahasan: 'Selection sort memilih nilai terkecil lalu menukarnya ke posisi paling depan bagian yang belum terurut.',
    },
    {
      id: 'ss-2',
      pertanyaan: 'Data [29, 10, 14, 37, 13]. Nilai berapa yang ditukar ke indeks 0 pada putaran pertama?',
      pilihan: ['29', '10', '13', '14'],
      kunci: 1,
      pembahasan: 'Nilai terkecil dari seluruh data adalah 10, jadi 10 ditukar ke indeks 0.',
    },
    {
      id: 'ss-3',
      pertanyaan: 'Bagaimana isi data [29, 10, 14, 37, 13] setelah putaran pertama selection sort?',
      pilihan: ['[10, 29, 14, 37, 13]', '[10, 13, 14, 29, 37]', '[29, 10, 14, 13, 37]', '[10, 14, 29, 37, 13]'],
      kunci: 0,
      pembahasan: 'Nilai terkecil 10 ada di indeks 1, jadi data[0] = 29 ditukar dengan data[1] = 10.',
    },
    {
      id: 'ss-4',
      pertanyaan: 'Setelah putaran pertama, data menjadi [10, 29, 14, 37, 13]. Bagaimana isinya setelah putaran kedua?',
      pilihan: ['[10, 13, 14, 37, 29]', '[10, 14, 29, 37, 13]', '[10, 13, 29, 14, 37]', '[10, 13, 14, 29, 37]'],
      kunci: 0,
      pembahasan: 'Bagian yang belum terurut [29, 14, 37, 13] memiliki minimum 13 di indeks 4. data[1] = 29 ditukar dengan data[4] = 13.',
    },
    {
      id: 'ss-5',
      pertanyaan: 'Berapa penukaran paling banyak yang dilakukan selection sort untuk mengurutkan n data?',
      pilihan: ['n − 1', 'n', 'n(n − 1)/2', 'n²'],
      kunci: 0,
      pembahasan: 'Setiap putaran melakukan paling banyak satu penukaran, dan ada n − 1 putaran.',
    },
  ],
};
