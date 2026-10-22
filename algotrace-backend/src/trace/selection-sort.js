// Selection sort: pilih nilai terkecil dari bagian yang belum terurut, pindahkan ke depan.
import { buatPencatat, rentang, susunPilihan, pilihanYaTidak, formatData } from './utils.js';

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
    keterangan: `Urutkan ${n} data dari kecil ke besar. Pada setiap putaran, cari nilai terkecil di bagian yang belum terurut lalu pindahkan ke depan.`,
  });

  for (let i = 0; i < n - 1; i++) {
    let min = i;
    const iPutaran = catat({
      aksi: 'putaran',
      baris: 2,
      data: a,
      sorot: { minimum: i, terurut },
      variabel: { i, min },
      keterangan: `Putaran ke-${i + 1}: anggap data[${i}] = ${a[i]} sebagai minimum sementara.`,
    });
    const bagian = a.slice(i);
    const titikPutaran = { tipe: 'nilai_minimum', langkah: iPutaran, putaran: i + 1, i, bagian, awal: a[i] };
    const titikLangkah = [];

    for (let j = i + 1; j < n; j++) {
      const iBanding = catat({
        aksi: 'bandingkan',
        baris: 4,
        data: a,
        sorot: { aktif: [j], minimum: min, terurut },
        variabel: { i, j, min },
        keterangan: `Bandingkan data[${j}] = ${a[j]} dengan minimum sementara data[${min}] = ${a[min]}.`,
      });
      perbandingan++;
      const pindah = a[j] < a[min];
      titikLangkah.push({
        tipe: 'pindah_minimum',
        langkah: iBanding,
        ungkap: iBanding + 1,
        putaran: i + 1,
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
          variabel: { i, j, min },
          keterangan: `${a[j]} < ${lama}, jadi minimum sementara pindah ke indeks ${j}.`,
        });
      } else {
        catat({
          aksi: 'tetap',
          baris: 4,
          data: a,
          sorot: { aktif: [j], minimum: min, terurut },
          variabel: { i, j, min },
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
        variabel: { i, min },
        keterangan: `Tukar data[${i}] = ${x} dengan data[${min}] = ${y}. Nilai ${y} kini berada di posisi akhirnya.`,
      });
    } else {
      iTukar = catat({
        aksi: 'tetap_posisi',
        baris: 6,
        data: a,
        sorot: { terurut },
        variabel: { i, min },
        keterangan: `Minimum sudah berada di indeks ${i}, jadi tidak perlu ditukar.`,
      });
    }
    titikPutaran.ungkap = iTukar;

    // Sama seperti bubble sort: putaran ganjil per langkah, putaran genap per putaran.
    if ((i + 1) % 2 === 0) titik.push(titikPutaran);
    else titik.push(...titikLangkah);
  }

  catat({
    aksi: 'selesai',
    data: a,
    sorot: { terurut: rentang(0, n - 1) },
    keterangan: `Data sudah terurut: ${formatData(a)}. Total ${perbandingan} perbandingan dan ${penukaran} penukaran.`,
  });

  return { langkah, hasil: { data: a, jumlahPerbandingan: perbandingan, jumlahPenukaran: penukaran }, titik };
}

export function buatSoal(t, { rng }) {
  if (t.tipe === 'pindah_minimum') {
    const { pilihan, jawaban } = pilihanYaTidak(t.pindah);
    return {
      jenis: 'pindah_minimum',
      level: 'kecil',
      tampilkanLangkah: t.langkah,
      ungkapLangkah: t.ungkap,
      pertanyaan: `Minimum sementara saat ini data[${t.indeksMin}] = ${t.nilaiMin}. Lalu data[${t.j}] = ${t.nilai} diperiksa. Apakah minimum sementara pindah ke indeks ${t.j}?`,
      pilihan,
      jawaban,
      penjelasan: t.pindah
        ? `${t.nilai} < ${t.nilaiMin}, jadi indeks ${t.j} menjadi minimum sementara yang baru.`
        : `${t.nilai} tidak lebih kecil dari ${t.nilaiMin}, jadi minimum sementara tetap di indeks ${t.indeksMin}.`,
    };
  }

  if (t.tipe === 'nilai_minimum') {
    const unik = [...new Set(t.bagian)];
    const terkecil = Math.min(...unik);
    const urutNaik = [...unik].sort((p, q) => p - q);
    // Pengecoh: nilai awal (mengira tidak berubah), nilai terbesar, nilai terkecil kedua.
    const susun = susunPilihan(terkecil, [t.awal, urutNaik[urutNaik.length - 1], urutNaik[1], ...urutNaik], rng);
    if (!susun) return null;
    return {
      jenis: 'nilai_minimum',
      level: 'besar',
      tampilkanLangkah: t.langkah,
      ungkapLangkah: t.ungkap,
      pertanyaan: `Putaran ke-${t.putaran}. Bagian yang belum terurut: ${formatData(t.bagian)}. Nilai berapa yang akan dipindahkan ke indeks ${t.i}?`,
      pilihan: susun.pilihan.map(String),
      jawaban: susun.jawaban,
      penjelasan: `Selection sort mencari nilai terkecil di bagian yang belum terurut, yaitu ${terkecil}, lalu menukarnya ke indeks ${t.i}.`,
    };
  }
  return null;
}
