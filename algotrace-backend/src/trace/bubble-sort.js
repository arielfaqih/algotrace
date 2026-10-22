// Bubble sort: bandingkan pasangan bertetangga, tukar jika urutannya salah.
import { buatPencatat, rentang, acak, susunPilihan, pilihanYaTidak, formatData } from './utils.js';

export const pseudocode = [
  'untuk i dari 0 sampai n − 2:',
  '    untuk j dari 0 sampai n − 2 − i:',
  '        jika data[j] > data[j + 1]:',
  '            tukar data[j] dan data[j + 1]',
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
    keterangan: `Urutkan ${n} data dari kecil ke besar. Pada setiap putaran, nilai terbesar yang belum terurut bergeser ke kanan.`,
  });

  for (let i = 0; i < n - 1; i++) {
    const sebelum = [...a];
    const iPutaran = catat({
      aksi: 'putaran',
      baris: 1,
      data: a,
      sorot: { terurut },
      variabel: { i },
      keterangan: `Putaran ke-${i + 1}: bandingkan pasangan bertetangga dari indeks 0 sampai ${n - 1 - i}.`,
    });
    const titikPutaran = { tipe: 'isi_setelah_putaran', langkah: iPutaran, putaran: i + 1, sebelum };
    const titikLangkah = [];

    for (let j = 0; j <= n - 2 - i; j++) {
      const x = a[j];
      const y = a[j + 1];
      const iBanding = catat({
        aksi: 'bandingkan',
        baris: 3,
        data: a,
        sorot: { aktif: [j, j + 1], terurut },
        variabel: { i, j },
        keterangan: `Bandingkan data[${j}] = ${x} dengan data[${j + 1}] = ${y}.`,
      });
      perbandingan++;
      const tukar = x > y;
      titikLangkah.push({ tipe: 'tukar', langkah: iBanding, ungkap: iBanding + 1, putaran: i + 1, j, x, y, tukar });

      if (tukar) {
        [a[j], a[j + 1]] = [y, x];
        penukaran++;
        catat({
          aksi: 'tukar',
          baris: 4,
          data: a,
          sorot: { tukar: [j, j + 1], terurut },
          variabel: { i, j },
          keterangan: `${x} > ${y}, jadi keduanya ditukar. Data menjadi ${formatData(a)}.`,
        });
      } else {
        catat({
          aksi: 'tetap',
          baris: 3,
          data: a,
          sorot: { aktif: [j, j + 1], terurut },
          variabel: { i, j },
          keterangan: `${x} ≤ ${y}, tidak perlu ditukar.`,
        });
      }
    }

    terurut = [...terurut, n - 1 - i];
    const iSelesai = catat({
      aksi: 'putaran_selesai',
      baris: 1,
      data: a,
      sorot: { terurut },
      variabel: { i },
      keterangan: `Putaran ke-${i + 1} selesai. ${a[n - 1 - i]} sudah berada di posisi akhirnya (indeks ${n - 1 - i}).`,
    });
    titikPutaran.ungkap = iSelesai;
    titikPutaran.sesudah = [...a];

    // Putaran ganjil dilatih per langkah, putaran genap ditanya hasil putarannya.
    // Dengan begitu jawaban soal putaran tidak membocorkan soal per langkah.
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

/** Pengecoh untuk soal "isi data setelah putaran". */
function pengecohIsiData(benar, sebelum, rng) {
  const tetanggaTertukar = [];
  for (let k = 0; k < benar.length - 1; k++) {
    const salin = [...benar];
    [salin[k], salin[k + 1]] = [salin[k + 1], salin[k]];
    tetanggaTertukar.push(salin);
  }
  // Prioritas: data tidak berubah, langsung terurut, lalu variasi kecil dari jawaban.
  return [sebelum, [...benar].sort((p, q) => p - q), ...acak(tetanggaTertukar, rng)];
}

export function buatSoal(t, { data, rng }) {
  const n = data.length;

  if (t.tipe === 'tukar') {
    const { pilihan, jawaban } = pilihanYaTidak(t.tukar);
    return {
      jenis: 'tukar',
      level: 'kecil',
      tampilkanLangkah: t.langkah,
      ungkapLangkah: t.ungkap,
      pertanyaan: `Putaran ke-${t.putaran}: data[${t.j}] = ${t.x} dibandingkan dengan data[${t.j + 1}] = ${t.y}. Apakah keduanya ditukar?`,
      pilihan,
      jawaban,
      penjelasan: t.tukar
        ? `${t.x} > ${t.y}, jadi ditukar agar nilai yang lebih kecil berada di kiri.`
        : `${t.x} tidak lebih besar dari ${t.y}, jadi tidak ditukar.`,
    };
  }

  if (t.tipe === 'isi_setelah_putaran') {
    const susun = susunPilihan(t.sesudah, pengecohIsiData(t.sesudah, t.sebelum, rng), rng);
    if (!susun) return null;
    const posisi = n - t.putaran;
    return {
      jenis: 'isi_setelah_putaran',
      level: 'besar',
      tampilkanLangkah: t.langkah,
      ungkapLangkah: t.ungkap,
      pertanyaan: `Data sebelum putaran ke-${t.putaran}: ${formatData(t.sebelum)}. Bagaimana isi data setelah putaran ke-${t.putaran} selesai?`,
      pilihan: susun.pilihan.map(formatData),
      jawaban: susun.jawaban,
      penjelasan: `Pasangan bertetangga dibandingkan dari kiri ke kanan dan ditukar jika urutannya salah. Nilai terbesar yang belum terurut, ${t.sesudah[posisi]}, bergeser ke indeks ${posisi}. Hasilnya ${formatData(t.sesudah)}.`,
    };
  }
  return null;
}
