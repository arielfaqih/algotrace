// Selection sort: pilih nilai terkecil dari bagian yang belum terurut, pindahkan ke depan.
import { buatPencatat, buatPenanda, rentang, susunPilihan, rakitSoal, opsiPolos, formatData } from './utils.js';

export const pseudocode = [
  'untuk i dari 0 sampai n − 2:',
  '    min ← i',
  '    untuk j dari i + 1 sampai n − 1:',
  '        jika data[j] < data[min]:',
  '            min ← j',
  '    tukar data[i] dan data[min]',
];

export function jalankan(input) {
  const { langkah, catat } = buatPencatat();
  const titik = [];
  const a = [...input];
  const n = a.length;
  let terurut = [];
  let perbandingan = 0;
  let penukaran = 0;

  catat({
    aksi: 'mulai',
    baris: 1,
    data: a,
    variabel: { n },
    fase: 'Persiapan',
    judul: 'Mulai Pengurutan',
    keterangan: `Urutkan ${n} data dari kecil ke besar. Pada setiap putaran, cari nilai terkecil di bagian yang belum terurut lalu pindahkan ke depan.`,
  });

  for (let i = 0; i < n - 1; i++) {
    const putaran = i + 1;
    let min = i;
    const iPutaran = catat({
      aksi: 'putaran',
      baris: 2,
      data: a,
      sorot: { minimum: i, terurut },
      penanda: buatPenanda([
        [i, 'i'],
        [min, 'min'],
      ]),
      variabel: { i, min },
      fase: `Putaran ${putaran}`,
      judul: 'Minimum Sementara',
      keterangan: `Putaran ke-${putaran}: anggap data[${i}] = ${a[i]} sebagai minimum sementara.`,
    });
    const titikPutaran = { tipe: 'nilai_minimum', langkah: iPutaran, putaran, i, bagian: a.slice(i), awal: a[i] };
    const titikLangkah = [];

    for (let j = i + 1; j < n; j++) {
      const pindah = a[j] < a[min];
      const penanda = buatPenanda([
        [i, 'i'],
        [j, 'j'],
        [min, 'min'],
      ]);
      const kondisi = { teks: `${a[j]} < ${a[min]}`, hasil: pindah };
      const iBanding = catat({
        aksi: 'bandingkan',
        baris: 4,
        data: a,
        sorot: { aktif: [j], minimum: min, terurut },
        penanda,
        variabel: { i, j, min },
        fase: `Putaran ${putaran} • Cari Minimum`,
        judul: 'Bandingkan dengan Minimum',
        kondisi,
        keterangan: `Bandingkan data[${j}] = ${a[j]} dengan minimum sementara data[${min}] = ${a[min]}.`,
      });
      perbandingan++;
      titikLangkah.push({
        tipe: 'pindah_minimum',
        langkah: iBanding,
        ungkap: iBanding + 1,
        putaran,
        i,
        j,
        nilai: a[j],
        indeksMin: min,
        nilaiMin: a[min],
        pindah,
      });

      if (pindah) {
        const lama = a[min];
        min = j;
        catat({
          aksi: 'minimum_baru',
          baris: 5,
          data: a,
          sorot: { minimum: min, terurut },
          penanda: buatPenanda([
            [i, 'i'],
            [min, 'j, min'],
          ]),
          variabel: { i, j, min },
          fase: `Putaran ${putaran} • Cari Minimum`,
          judul: 'Minimum Baru',
          kondisi,
          keterangan: `${a[j]} < ${lama}, jadi minimum sementara pindah ke indeks ${j}.`,
        });
      } else {
        catat({
          aksi: 'tetap',
          baris: 4,
          data: a,
          sorot: { aktif: [j], minimum: min, terurut },
          penanda,
          variabel: { i, j, min },
          fase: `Putaran ${putaran} • Cari Minimum`,
          judul: 'Minimum Tetap',
          kondisi,
          keterangan: `${a[j]} tidak lebih kecil dari ${a[min]}, minimum tetap di indeks ${min}.`,
        });
      }
    }

    terurut = [...terurut, i];
    let iTukar;
    if (min !== i) {
      const x = a[i];
      const y = a[min];
      [a[i], a[min]] = [y, x];
      penukaran++;
      iTukar = catat({
        aksi: 'tukar',
        baris: 6,
        data: a,
        sorot: { tukar: [i, min], terurut },
        penanda: buatPenanda([
          [i, 'i'],
          [min, 'min'],
        ]),
        variabel: { i, min },
        fase: `Putaran ${putaran} • Penukaran`,
        judul: 'Tukar ke Depan',
        keterangan: `Tukar data[${i}] = ${x} dengan data[${min}] = ${y}. Nilai ${y} kini berada di posisi akhirnya.`,
      });
    } else {
      iTukar = catat({
        aksi: 'tetap_posisi',
        baris: 6,
        data: a,
        sorot: { terurut },
        penanda: buatPenanda([[i, 'i, min']]),
        variabel: { i, min },
        fase: `Putaran ${putaran} • Penukaran`,
        judul: 'Sudah di Posisinya',
        keterangan: `Minimum sudah berada di indeks ${i}, jadi tidak perlu ditukar.`,
      });
    }
    titikPutaran.ungkap = iTukar;

    // Sama seperti bubble sort: putaran ganjil per langkah, putaran genap per putaran.
    if (putaran % 2 === 0) titik.push(titikPutaran);
    else titik.push(...titikLangkah);
  }

  catat({
    aksi: 'selesai',
    data: a,
    sorot: { terurut: rentang(0, n - 1) },
    fase: 'Selesai',
    judul: 'Data Terurut',
    keterangan: `Data sudah terurut: ${formatData(a)}. Total ${perbandingan} perbandingan dan ${penukaran} penukaran.`,
  });

  return { langkah, hasil: { data: a, jumlahPerbandingan: perbandingan, jumlahPenukaran: penukaran }, titik };
}

export function buatSoal(t, { rng }) {
  if (t.tipe === 'pindah_minimum') {
    const semuaOpsi = {
      pindah: { judul: `Pindah ke indeks ${t.j}`, deskripsi: `${t.nilai} menjadi minimum sementara` },
      tetap: { judul: `Tetap di indeks ${t.indeksMin}`, deskripsi: `${t.nilaiMin} tetap menjadi minimum sementara` },
      tukarLangsung: { judul: `Langsung tukar data[${t.i}] dan data[${t.j}]`, deskripsi: 'Menukar sebelum semua nilai diperiksa' },
    };
    const susun = susunPilihan(t.pindah ? 'pindah' : 'tetap', ['pindah', 'tetap', 'tukarLangsung'], rng, 3);
    return rakitSoal({
      jenis: 'pindah_minimum',
      level: 'kecil',
      titik: t,
      judul: 'Apa yang terjadi selanjutnya?',
      pertanyaan: `Minimum sementara saat ini data[${t.indeksMin}] = ${t.nilaiMin}. Lalu data[${t.j}] = ${t.nilai} diperiksa.`,
      opsi: susun.pilihan.map((k) => semuaOpsi[k]),
      jawaban: susun.jawaban,
      penjelasan: t.pindah
        ? `${t.nilai} < ${t.nilaiMin}, jadi indeks ${t.j} menjadi minimum sementara yang baru. Penukaran baru dilakukan di akhir putaran.`
        : `${t.nilai} tidak lebih kecil dari ${t.nilaiMin}, jadi minimum sementara tetap di indeks ${t.indeksMin}.`,
      petunjuk:
        'Minimum sementara hanya berpindah jika nilai yang diperiksa lebih kecil. Penukaran baru dilakukan setelah semua nilai di putaran itu diperiksa.',
      kondisi: {
        ekspresi: `data[${t.j}] < data[${t.indeksMin}]`,
        nilai: `${t.nilai} < ${t.nilaiMin}`,
        hasil: t.pindah,
        syarat: 'Syarat pindah (data[j] < data[min])',
      },
      tabel: [
        { label: 'min sebelum', nilai: t.indeksMin },
        { label: 'min sesudah', nilai: t.pindah ? t.j : t.indeksMin },
      ],
    });
  }

  if (t.tipe === 'nilai_minimum') {
    const unik = [...new Set(t.bagian)];
    const terkecil = Math.min(...unik);
    const urutNaik = [...unik].sort((p, q) => p - q);
    // Pengecoh: nilai awal (mengira tidak berubah), nilai terbesar, nilai terkecil kedua.
    const susun = susunPilihan(terkecil, [t.awal, urutNaik[urutNaik.length - 1], urutNaik[1], ...urutNaik], rng);
    if (!susun) return null;
    return rakitSoal({
      jenis: 'nilai_minimum',
      level: 'besar',
      titik: t,
      judul: `Nilai mana yang dipindahkan ke indeks ${t.i}?`,
      pertanyaan: `Putaran ke-${t.putaran}. Bagian yang belum terurut: ${formatData(t.bagian)}.`,
      opsi: susun.pilihan.map((x) => opsiPolos(String(x))),
      jawaban: susun.jawaban,
      penjelasan: `Selection sort mencari nilai terkecil di bagian yang belum terurut, yaitu ${terkecil}, lalu menukarnya ke indeks ${t.i}.`,
      petunjuk: 'Selection sort memilih nilai terkecil dari bagian yang belum terurut, lalu menukarnya ke posisi paling depan bagian itu.',
      tabel: [
        { label: 'nilai terkecil', nilai: terkecil },
        { label: 'ditukar ke indeks', nilai: t.i },
      ],
    });
  }
  return null;
}
