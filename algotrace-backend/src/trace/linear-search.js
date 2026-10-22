// Linear search: periksa data satu per satu dari indeks 0.
import { buatPencatat, rentang, susunPilihan, pilihanYaTidak, formatData } from './utils.js';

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
    keterangan: `Cari ${target} di antara ${n} data, mulai dari indeks 0.`,
  });

  let indeks = -1;
  for (let i = 0; i < n; i++) {
    const dilewati = rentang(0, i - 1);
    const iBanding = catat({
      aksi: 'bandingkan',
      baris: 2,
      data,
      sorot: { aktif: [i], dilewati },
      variabel: { i, target },
      keterangan: `Bandingkan data[${i}] = ${data[i]} dengan target ${target}.`,
    });
    const cocok = data[i] === target;
    titik.push({ tipe: 'cocok', langkah: iBanding, ungkap: iBanding + 1, i, nilai: data[i], cocok, terakhir: i === n - 1 });

    if (cocok) {
      catat({
        aksi: 'ditemukan',
        baris: 3,
        data,
        sorot: { ditemukan: i, dilewati },
        variabel: { i, target },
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
      variabel: { i, target },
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

/** Mengubah satu titik menjadi soal pilihan ganda. */
export function buatSoal(t, { data, target, rng }) {
  if (t.tipe === 'jumlah_perbandingan') {
    const { jumlahPerbandingan: jp, indeks, n } = t;
    // Pengecoh: salah hitung satu, memeriksa semua data, atau menjawab indeks.
    const pengecoh = [indeks, jp - 1, jp + 1, n, 1].filter((x) => x >= 1 && x <= n);
    const susun = susunPilihan(jp, pengecoh, rng);
    if (!susun) return null;
    return {
      jenis: 'jumlah_perbandingan',
      level: 'besar',
      tampilkanLangkah: t.langkah,
      ungkapLangkah: t.ungkap,
      pertanyaan: `Target ${target} dicari pada data ${formatData(data)}. Berapa kali perbandingan dilakukan sampai pencarian berhenti?`,
      pilihan: susun.pilihan.map(String),
      jawaban: susun.jawaban,
      penjelasan:
        indeks === -1
          ? `Target tidak ada, jadi semua ${n} data diperiksa: ${n} perbandingan.`
          : `Indeks 0 sampai ${indeks} diperiksa, jadi ada ${jp} perbandingan. Karena indeks dimulai dari 0, banyak perbandingan = indeks + 1.`,
    };
  }

  if (t.tipe === 'cocok') {
    const { pilihan, jawaban } = pilihanYaTidak(t.cocok);
    let penjelasan;
    if (t.cocok) penjelasan = `${t.nilai} sama dengan ${target}, jadi target ditemukan dan pencarian berhenti.`;
    else if (t.terakhir) penjelasan = `${t.nilai} tidak sama dengan ${target} dan tidak ada data lagi, jadi hasilnya −1.`;
    else penjelasan = `${t.nilai} tidak sama dengan ${target}, jadi pencarian lanjut ke indeks ${t.i + 1}.`;
    return {
      jenis: 'cocok',
      level: 'kecil',
      tampilkanLangkah: t.langkah,
      ungkapLangkah: t.ungkap,
      pertanyaan: `data[${t.i}] = ${t.nilai} dibandingkan dengan target ${target}. Apakah pencarian berhenti di indeks ini?`,
      pilihan,
      jawaban,
      penjelasan,
    };
  }
  return null;
}
