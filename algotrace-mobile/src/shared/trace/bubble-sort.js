// Bubble sort: bandingkan pasangan bertetangga, tukar jika urutannya salah.
import { buatPencatat, buatPenanda, rentang, acak, susunPilihan, rakitSoal, opsiPolos, formatData } from './utils.js';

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
    fase: 'Persiapan',
    judul: 'Mulai Pengurutan',
    keterangan: `Urutkan ${n} data dari kecil ke besar. Pada setiap putaran, nilai terbesar yang belum terurut bergeser ke kanan.`,
  });

  for (let i = 0; i < n - 1; i++) {
    const putaran = i + 1;
    const batas = n - 2 - i; // nilai j terakhir pada putaran ini
    const sebelum = [...a];
    const iPutaran = catat({
      aksi: 'putaran',
      baris: 1,
      data: a,
      sorot: { terurut },
      variabel: { i },
      fase: `Putaran ${putaran}`,
      judul: 'Putaran Baru',
      keterangan: `Putaran ke-${putaran}: bandingkan pasangan bertetangga dari indeks 0 sampai ${n - 1 - i}.`,
    });
    const titikPutaran = { tipe: 'isi_setelah_putaran', langkah: iPutaran, putaran, sebelum };
    const titikLangkah = [];

    for (let j = 0; j <= batas; j++) {
      const x = a[j];
      const y = a[j + 1];
      const tukar = x > y;
      const penanda = buatPenanda([
        [j, `j=${j}`],
        [j + 1, `j+1=${j + 1}`],
      ]);
      const kondisi = { teks: `${x} > ${y}`, hasil: tukar };
      const iBanding = catat({
        aksi: 'bandingkan',
        baris: 3,
        data: a,
        sorot: { aktif: [j, j + 1], terurut },
        penanda,
        variabel: { i, j },
        fase: `Putaran ${putaran} • Perbandingan`,
        judul: 'Logika Komparasi',
        kondisi,
        keterangan: `Bandingkan data[${j}] = ${x} dengan data[${j + 1}] = ${y}.`,
      });
      perbandingan++;
      titikLangkah.push({
        tipe: 'tukar',
        langkah: iBanding,
        ungkap: iBanding + 1,
        putaran,
        j,
        x,
        y,
        tukar,
        batas,
        data: [...a],
      });

      if (tukar) {
        [a[j], a[j + 1]] = [y, x];
        penukaran++;
        catat({
          aksi: 'tukar',
          baris: 4,
          data: a,
          sorot: { tukar: [j, j + 1], terurut },
          penanda,
          variabel: { i, j },
          fase: `Putaran ${putaran} • Penukaran`,
          judul: 'Tukar Posisi',
          kondisi,
          keterangan: `${x} > ${y}, jadi keduanya ditukar. Data menjadi ${formatData(a)}.`,
        });
      } else {
        catat({
          aksi: 'tetap',
          baris: 3,
          data: a,
          sorot: { aktif: [j, j + 1], terurut },
          penanda,
          variabel: { i, j },
          fase: `Putaran ${putaran} • Perbandingan`,
          judul: 'Tidak Ditukar',
          kondisi,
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
      fase: `Putaran ${putaran}`,
      judul: 'Putaran Selesai',
      keterangan: `Putaran ke-${putaran} selesai. ${a[n - 1 - i]} sudah berada di posisi akhirnya (indeks ${n - 1 - i}).`,
    });
    titikPutaran.ungkap = iSelesai;
    titikPutaran.sesudah = [...a];

    // Putaran ganjil dilatih per langkah, putaran genap ditanya hasil putarannya.
    // Dengan begitu jawaban soal putaran tidak membocorkan soal per langkah.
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
    const adaPasanganBerikut = t.j + 1 <= t.batas;
    const semuaOpsi = {
      tukar: { judul: `Tukar ${t.x} dan ${t.y}`, deskripsi: 'Posisi kedua nilai dibalik' },
      tetap: {
        judul: adaPasanganBerikut ? `Tidak ditukar, lanjut ke ${t.y} dan ${t.data[t.j + 2]}` : 'Tidak ditukar, putaran selesai',
        deskripsi: 'Posisi kedua nilai tetap',
      },
      sekaligus: { judul: 'Urutkan semua sekaligus', deskripsi: 'Langsung memindahkan seluruh nilai ke posisi akhir' },
    };
    const susun = susunPilihan(t.tukar ? 'tukar' : 'tetap', ['tukar', 'tetap', 'sekaligus'], rng, 3);
    return rakitSoal({
      jenis: 'tukar',
      level: 'kecil',
      titik: t,
      judul: 'Apa yang terjadi selanjutnya?',
      pertanyaan: `Putaran ke-${t.putaran}: data[${t.j}] = ${t.x} dibandingkan dengan data[${t.j + 1}] = ${t.y}.`,
      opsi: susun.pilihan.map((k) => semuaOpsi[k]),
      jawaban: susun.jawaban,
      penjelasan: t.tukar
        ? `${t.x} > ${t.y}, jadi keduanya ditukar agar nilai yang lebih besar terus bergeser ke kanan.`
        : `${t.x} tidak lebih besar dari ${t.y}, jadi posisinya tetap dan perbandingan bergeser satu indeks.`,
      petunjuk:
        'Pada pengurutan menaik, jika nilai kiri lebih besar daripada nilai kanan (data[j] > data[j + 1]), kedua nilai ditukar posisinya.',
      kondisi: {
        ekspresi: `data[${t.j}] > data[${t.j + 1}]`,
        nilai: `${t.x} > ${t.y}`,
        hasil: t.tukar,
        syarat: 'Syarat tukar (data[j] > data[j + 1])',
      },
      tabel: t.tukar
        ? [
            { label: 'temp', nilai: t.x },
            { label: `data[${t.j}] baru`, nilai: t.y },
            { label: `data[${t.j + 1}] baru`, nilai: t.x },
          ]
        : null,
    });
  }

  if (t.tipe === 'isi_setelah_putaran') {
    const susun = susunPilihan(t.sesudah, pengecohIsiData(t.sesudah, t.sebelum, rng), rng);
    if (!susun) return null;
    const posisi = n - t.putaran;
    return rakitSoal({
      jenis: 'isi_setelah_putaran',
      level: 'besar',
      titik: t,
      judul: `Bagaimana isi data setelah putaran ke-${t.putaran}?`,
      pertanyaan: `Data sebelum putaran ke-${t.putaran}: ${formatData(t.sebelum)}.`,
      opsi: susun.pilihan.map((d) => opsiPolos(formatData(d))),
      jawaban: susun.jawaban,
      penjelasan: `Pasangan bertetangga dibandingkan dari kiri ke kanan dan ditukar jika urutannya salah. Nilai terbesar yang belum terurut, ${t.sesudah[posisi]}, bergeser ke indeks ${posisi}. Hasilnya ${formatData(t.sesudah)}.`,
      petunjuk:
        'Dalam satu putaran, pasangan bertetangga dibandingkan dari kiri ke kanan. Nilai terbesar yang belum terurut ikut bergeser sampai ke ujung kanan.',
    });
  }
  return null;
}
