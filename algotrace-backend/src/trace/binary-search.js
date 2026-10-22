// Binary search: bagi dua rentang pencarian pada data yang sudah terurut.
import { buatPencatat, diLuarRentang, susunPilihan } from './utils.js';

export const pseudocode = [
  'low ← 0, high ← n − 1',
  'selama low ≤ high:',
  '    mid ← (low + high) div 2',
  '    jika data[mid] = target:',
  '        kembalikan mid',
  '    jika data[mid] < target:',
  '        low ← mid + 1',
  '    selain itu:',
  '        high ← mid − 1',
  'kembalikan −1',
];

export function jalankan(data, target) {
  const { langkah, catat } = buatPencatat();
  const titik = [];
  const n = data.length;
  let low = 0;
  let high = n - 1;

  // Indeks langkah terakhir sebelum mid dihitung; di sinilah soal "berapa mid?" ditanyakan.
  let iSebelum = catat({
    aksi: 'mulai',
    baris: 1,
    data,
    sorot: { rentang: [low, high] },
    variabel: { low, high, target },
    keterangan: `low = 0 dan high = ${n - 1}. Seluruh data masih mungkin berisi ${target}.`,
  });

  let indeks = -1;
  let perbandingan = 0;
  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    titik.push({ tipe: 'mid', langkah: iSebelum, ungkap: iSebelum + 1, low, high, mid });

    const iTengah = catat({
      aksi: 'tengah',
      baris: 3,
      data,
      sorot: { rentang: [low, high], tengah: mid, aktif: [mid], dilewati: diLuarRentang(n, low, high) },
      variabel: { low, high, mid, target },
      keterangan: `mid = (${low} + ${high}) div 2 = ${mid}. Bandingkan data[${mid}] = ${data[mid]} dengan target ${target}.`,
    });
    perbandingan++;

    const nilai = data[mid];
    const arah = nilai === target ? 'ditemukan' : nilai < target ? 'kanan' : 'kiri';
    titik.push({ tipe: 'arah', langkah: iTengah, ungkap: iTengah + 1, mid, nilai, arah });

    if (arah === 'ditemukan') {
      catat({
        aksi: 'ditemukan',
        baris: 5,
        data,
        sorot: { ditemukan: mid, dilewati: diLuarRentang(n, mid, mid) },
        variabel: { low, high, mid, target },
        keterangan: `${nilai} = ${target}, target ditemukan di indeks ${mid}.`,
      });
      indeks = mid;
      break;
    }

    if (arah === 'kanan') {
      low = mid + 1;
      iSebelum = catat({
        aksi: 'geser_kanan',
        baris: 7,
        data,
        sorot: { rentang: low <= high ? [low, high] : null, dilewati: diLuarRentang(n, low, high) },
        variabel: { low, high, mid, target },
        keterangan: `${nilai} < ${target}, jadi target pasti di sebelah kanan mid. low = mid + 1 = ${low}.`,
      });
    } else {
      high = mid - 1;
      iSebelum = catat({
        aksi: 'geser_kiri',
        baris: 9,
        data,
        sorot: { rentang: low <= high ? [low, high] : null, dilewati: diLuarRentang(n, low, high) },
        variabel: { low, high, mid, target },
        keterangan: `${nilai} > ${target}, jadi target pasti di sebelah kiri mid. high = mid − 1 = ${high}.`,
      });
    }
  }

  if (indeks === -1) {
    catat({
      aksi: 'tidak_ditemukan',
      baris: 10,
      data,
      sorot: { dilewati: diLuarRentang(n, 0, -1) },
      variabel: { low, high, target },
      keterangan: `low (${low}) > high (${high}), rentang pencarian kosong. Target ${target} tidak ditemukan.`,
    });
  }

  return {
    langkah,
    hasil: { ditemukan: indeks !== -1, indeks, jumlahPerbandingan: perbandingan },
    titik,
  };
}

const TEKS_ARAH = {
  ditemukan: 'Berhenti, target ditemukan di indeks mid',
  kanan: 'Cari di bagian kanan (low = mid + 1)',
  kiri: 'Cari di bagian kiri (high = mid − 1)',
};

export function buatSoal(t, { data, target, rng }) {
  const n = data.length;

  if (t.tipe === 'mid') {
    const { low, high, mid } = t;
    // Pengecoh: membulatkan ke atas, memakai low/high, atau lupa membagi dua.
    const pengecoh = [Math.ceil((low + high) / 2), mid + 1, mid - 1, low, high, low + high].filter(
      (x) => x >= 0 && x < n,
    );
    const susun = susunPilihan(mid, pengecoh, rng);
    if (!susun) return null;
    return {
      jenis: 'mid',
      level: 'besar',
      tampilkanLangkah: t.langkah,
      ungkapLangkah: t.ungkap,
      pertanyaan: `low = ${low} dan high = ${high}. Berapa indeks mid berikutnya?`,
      pilihan: susun.pilihan.map((x) => `Indeks ${x}`),
      jawaban: susun.jawaban,
      penjelasan: `mid = (${low} + ${high}) div 2 = ${mid}. Operasi div membagi lalu membulatkan ke bawah.`,
    };
  }

  if (t.tipe === 'arah') {
    const urutan = ['ditemukan', 'kanan', 'kiri'];
    const susun = susunPilihan(t.arah, urutan, rng, 3);
    const penjelasan = {
      ditemukan: `data[${t.mid}] = ${t.nilai} sama dengan target, jadi pencarian berhenti.`,
      kanan: `${t.nilai} < ${target}. Karena data terurut, semua nilai di kiri mid lebih kecil dari target, jadi pencarian pindah ke kanan.`,
      kiri: `${t.nilai} > ${target}. Karena data terurut, semua nilai di kanan mid lebih besar dari target, jadi pencarian pindah ke kiri.`,
    }[t.arah];
    return {
      jenis: 'arah',
      level: 'kecil',
      tampilkanLangkah: t.langkah,
      ungkapLangkah: t.ungkap,
      pertanyaan: `data[${t.mid}] = ${t.nilai} dan target = ${target}. Apa langkah berikutnya?`,
      pilihan: susun.pilihan.map((a) => TEKS_ARAH[a]),
      jawaban: susun.jawaban,
      penjelasan,
    };
  }
  return null;
}
