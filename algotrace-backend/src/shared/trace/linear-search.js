// Linear search: periksa data satu per satu dari indeks 0.
import { buatPencatat, buatPenanda, rentang, susunPilihan, rakitSoal, opsiPolos, formatData } from './utils.js';

export const pseudocode = [
  'untuk i dari 0 sampai n − 1:',
  '    jika data[i] = target:',
  '        kembalikan i',
  'kembalikan −1',
];

/**
 * Menjalankan algoritma sambil mencatat setiap langkah.
 * `titik` berisi momen-momen yang bisa dijadikan soal Tebak Langkah.
 */
export function jalankan(data, target) {
  const { langkah, catat } = buatPencatat();
  const titik = [];
  const n = data.length;

  const iMulai = catat({
    aksi: 'mulai',
    baris: 1,
    data,
    variabel: { n, target },
    fase: 'Persiapan',
    judul: 'Mulai Pencarian',
    keterangan: `Cari ${target} di antara ${n} data, mulai dari indeks 0.`,
  });

  let indeks = -1;
  for (let i = 0; i < n; i++) {
    const dilewati = rentang(0, i - 1);
    const cocok = data[i] === target;
    const penanda = buatPenanda([[i, `i=${i}`]]);
    const kondisi = { teks: `${data[i]} = ${target}`, hasil: cocok };
    const iBanding = catat({
      aksi: 'bandingkan',
      baris: 2,
      data,
      sorot: { aktif: [i], dilewati },
      penanda,
      variabel: { i, target },
      fase: `Iterasi i = ${i}`,
      judul: 'Bandingkan dengan Target',
      kondisi,
      keterangan: `Bandingkan data[${i}] = ${data[i]} dengan target ${target}.`,
    });
    titik.push({ tipe: 'cocok', langkah: iBanding, ungkap: iBanding + 1, i, nilai: data[i], cocok, terakhir: i === n - 1 });

    if (cocok) {
      catat({
        aksi: 'ditemukan',
        baris: 3,
        data,
        sorot: { ditemukan: i, dilewati },
        penanda,
        variabel: { i, target },
        fase: 'Selesai',
        judul: 'Target Ditemukan',
        kondisi,
        keterangan: `${data[i]} = ${target}, target ditemukan di indeks ${i}. Pencarian berhenti.`,
      });
      indeks = i;
      break;
    }
    catat({
      aksi: 'lanjut',
      baris: 1,
      data,
      sorot: { dilewati: rentang(0, i) },
      penanda,
      variabel: { i, target },
      fase: `Iterasi i = ${i}`,
      judul: i < n - 1 ? 'Lanjut ke Indeks Berikutnya' : 'Semua Data Diperiksa',
      kondisi,
      keterangan:
        i < n - 1
          ? `${data[i]} ≠ ${target}, lanjut ke indeks ${i + 1}.`
          : `${data[i]} ≠ ${target}. Semua data sudah diperiksa.`,
    });
  }

  if (indeks === -1) {
    catat({
      aksi: 'tidak_ditemukan',
      baris: 4,
      data,
      sorot: { dilewati: rentang(0, n - 1) },
      variabel: { target },
      fase: 'Selesai',
      judul: 'Target Tidak Ditemukan',
      keterangan: `Target ${target} tidak ada dalam data. Hasilnya −1.`,
    });
  }

  const jumlahPerbandingan = indeks === -1 ? n : indeks + 1;
  titik.unshift({ tipe: 'jumlah_perbandingan', langkah: iMulai, ungkap: langkah.length - 1, jumlahPerbandingan, indeks, n });

  return {
    langkah,
    hasil: { ditemukan: indeks !== -1, indeks, jumlahPerbandingan },
    titik,
  };
}

const PETUNJUK_COCOK =
  'Linear search memeriksa data satu per satu. Pencarian berhenti begitu data[i] sama dengan target, atau setelah semua data diperiksa.';

/** Mengubah satu titik menjadi soal pilihan ganda. */
export function buatSoal(t, { data, target, rng }) {
  if (t.tipe === 'jumlah_perbandingan') {
    const { jumlahPerbandingan: jp, indeks, n } = t;
    // Pengecoh: salah hitung satu, memeriksa semua data, atau menjawab indeks.
    const pengecoh = [indeks, jp - 1, jp + 1, n, 1].filter((x) => x >= 1 && x <= n);
    const susun = susunPilihan(jp, pengecoh, rng);
    if (!susun) return null;
    return rakitSoal({
      jenis: 'jumlah_perbandingan',
      level: 'besar',
      titik: t,
      judul: 'Berapa kali perbandingan dilakukan?',
      pertanyaan: `Target ${target} dicari pada data ${formatData(data)}. Hitung perbandingan sampai pencarian berhenti.`,
      opsi: susun.pilihan.map((x) => opsiPolos(`${x} perbandingan`)),
      jawaban: susun.jawaban,
      penjelasan:
        indeks === -1
          ? `Target tidak ada, jadi semua ${n} data diperiksa: ${n} perbandingan.`
          : `Indeks 0 sampai ${indeks} diperiksa, jadi ada ${jp} perbandingan. Karena indeks dimulai dari 0, banyak perbandingan = indeks + 1.`,
      petunjuk: 'Hitung setiap indeks yang diperiksa, mulai dari indeks 0 sampai pencarian berhenti.',
      tabel: [
        { label: 'indeks hasil', nilai: indeks === -1 ? '−1' : indeks },
        { label: 'perbandingan', nilai: jp },
      ],
    });
  }

  if (t.tipe === 'cocok') {
    const semuaOpsi = {
      ditemukan: { judul: 'Berhenti, target ditemukan', deskripsi: `Hasil pencarian adalah indeks ${t.i}` },
      lanjut: { judul: `Lanjut ke indeks ${t.i + 1}`, deskripsi: 'Periksa data berikutnya' },
      tidakAda: { judul: 'Berhenti, target tidak ada', deskripsi: 'Hasil pencarian adalah −1' },
      ulangi: { judul: 'Ulangi dari indeks 0', deskripsi: 'Periksa ulang semua data dari awal' },
    };
    let benar = 'lanjut';
    if (t.cocok) benar = 'ditemukan';
    else if (t.terakhir) benar = 'tidakAda';
    const kandidat = t.terakhir ? ['ditemukan', 'tidakAda', 'ulangi'] : ['ditemukan', 'lanjut', 'tidakAda'];
    const susun = susunPilihan(benar, kandidat, rng, 3);

    let penjelasan;
    if (t.cocok) penjelasan = `${t.nilai} sama dengan ${target}, jadi target ditemukan dan pencarian berhenti di indeks ${t.i}.`;
    else if (t.terakhir) penjelasan = `${t.nilai} tidak sama dengan ${target} dan tidak ada data lagi, jadi hasilnya −1.`;
    else penjelasan = `${t.nilai} tidak sama dengan ${target}, jadi pencarian lanjut ke indeks ${t.i + 1}.`;

    return rakitSoal({
      jenis: 'cocok',
      level: 'kecil',
      titik: t,
      judul: 'Apa yang terjadi selanjutnya?',
      pertanyaan: `data[${t.i}] = ${t.nilai} dibandingkan dengan target ${target}.`,
      opsi: susun.pilihan.map((k) => semuaOpsi[k]),
      jawaban: susun.jawaban,
      penjelasan,
      petunjuk: PETUNJUK_COCOK,
      kondisi: {
        ekspresi: `data[${t.i}] = target`,
        nilai: `${t.nilai} = ${target}`,
        hasil: t.cocok,
        syarat: 'Syarat berhenti (data[i] = target)',
      },
    });
  }
  return null;
}
