// Konten materi dan kuis Bubble Sort.
export default {
  slug: 'bubble-sort',
  nama: 'Bubble Sort',
  kategori: 'pengurutan',
  urutan: 3,
  ringkasan: 'Mengurutkan data dengan membandingkan pasangan yang bersebelahan dan menukarnya jika urutannya salah.',
  kompleksitas: { terbaik: 'O(n²)', rataRata: 'O(n²)', terburuk: 'O(n²)' },
  contoh: { data: [5, 1, 4, 2, 8] },
  materi: [
    {
      judul: 'Pengertian',
      isi: 'Bubble sort mengurutkan data dengan membandingkan dua elemen yang bersebelahan dan menukarnya jika urutannya salah. Pada setiap putaran, nilai terbesar yang belum terurut "menggelembung" ke kanan, seperti gelembung udara yang naik ke permukaan.',
    },
    {
      judul: 'Cara kerja',
      isi: '1. Bandingkan data[0] dan data[1]. Jika data[0] lebih besar, tukar.\n2. Geser ke pasangan berikutnya (data[1] dan data[2]), dan seterusnya sampai akhir bagian yang belum terurut.\n3. Di akhir putaran, nilai terbesar sudah berada di posisi paling kanan dan tidak perlu diperiksa lagi.\n4. Ulangi putaran untuk sisa data. Untuk n data dibutuhkan n − 1 putaran.',
    },
    {
      judul: 'Contoh',
      isi: 'Data [5, 1, 4, 2, 8]. Putaran 1: 5 dan 1 ditukar, 5 dan 4 ditukar, 5 dan 2 ditukar, 5 dan 8 tidak ditukar. Hasilnya [1, 4, 2, 5, 8], dan 8 sudah di posisi akhir. Putaran 2: 4 dan 2 ditukar sehingga data menjadi [1, 2, 4, 5, 8]. Putaran 3 dan 4 tidak menukar apa pun.',
    },
    {
      judul: 'Kapan dipakai',
      isi: 'Mudah dipahami dan diterapkan, tetapi lambat untuk data besar. Untuk n data ada n(n − 1)/2 perbandingan, misalnya 10 perbandingan untuk 5 data. Waktunya ditulis O(n²). Versi yang lebih hemat berhenti lebih awal jika satu putaran penuh tidak menukar apa pun.',
    },
    {
      judul: 'Kesalahan umum',
      isi: 'Membandingkan elemen yang tidak bersebelahan, atau mengira satu putaran langsung mengurutkan semua data. Satu putaran hanya menjamin satu elemen, yaitu yang terbesar, sampai di posisi akhirnya.',
    },
  ],
  kuis: [
    {
      id: 'bb-1',
      pertanyaan: 'Pada bubble sort, elemen mana yang dibandingkan di setiap langkah?',
      pilihan: ['Elemen pertama dan terakhir', 'Dua elemen yang bersebelahan', 'Elemen terkecil dan terbesar', 'Elemen tengah dengan elemen lainnya'],
      kunci: 1,
      pembahasan: 'Bubble sort selalu membandingkan pasangan bertetangga, yaitu data[j] dan data[j + 1].',
    },
    {
      id: 'bb-2',
      pertanyaan: 'Data [6, 2, 9, 1]. Bagaimana isi data setelah putaran pertama bubble sort (urut naik)?',
      pilihan: ['[2, 6, 1, 9]', '[1, 2, 6, 9]', '[2, 6, 9, 1]', '[2, 1, 6, 9]'],
      kunci: 0,
      pembahasan: '6 dan 2 ditukar, 6 dan 9 tidak ditukar, 9 dan 1 ditukar. Hasilnya [2, 6, 1, 9], dan 9 sudah di posisi akhir.',
    },
    {
      id: 'bb-3',
      pertanyaan: 'Setelah satu putaran bubble sort (urut naik) selesai, elemen mana yang pasti sudah berada di posisi akhirnya?',
      pilihan: ['Elemen terkecil, di posisi paling kiri', 'Elemen terbesar, di posisi paling kanan', 'Elemen di tengah data', 'Belum ada elemen yang pasti'],
      kunci: 1,
      pembahasan: 'Nilai terbesar selalu menang saat dibandingkan, sehingga ikut tertukar sampai ke ujung kanan.',
    },
    {
      id: 'bb-4',
      pertanyaan: 'Berapa jumlah perbandingan bubble sort (tanpa berhenti lebih awal) untuk mengurutkan 5 data?',
      pilihan: ['5', '10', '20', '25'],
      kunci: 1,
      pembahasan: 'Putaran 1 sampai 4 masing-masing membandingkan 4, 3, 2, dan 1 pasangan. Totalnya 10, sama dengan 5 × 4 / 2.',
    },
    {
      id: 'bb-5',
      pertanyaan: 'Data [4, 3, 2, 1] diurutkan naik dengan bubble sort. Berapa kali penukaran terjadi pada putaran pertama?',
      pilihan: ['1', '2', '3', '4'],
      kunci: 2,
      pembahasan: '4 ditukar dengan 3, lalu dengan 2, lalu dengan 1. Ada 3 penukaran dan data menjadi [3, 2, 1, 4].',
    },
  ],
};
