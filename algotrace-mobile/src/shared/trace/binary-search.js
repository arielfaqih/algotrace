// Binary search: bagi dua rentang pencarian pada data yang sudah terurut.
import { buatPencatat, buatPenanda, diLuarRentang, susunPilihan, rakitSoal, opsiPolos } from './utils.js';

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

const lambang = (nilai, target) => {
  if (nilai === target) return '=';
  return nilai < target ? '<' : '>';
};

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
    penanda: buatPenanda([
      [low, 'low'],
      [high, 'high'],
    ]),
    variabel: { low, high, target },
    fase: 'Persiapan',
    judul: 'Tentukan Rentang',
    keterangan: `low = 0 dan high = ${n - 1}. Seluruh data masih mungkin berisi ${target}.`,
  });

  let indeks = -1;
  let iterasi = 0;
  while (low <= high) {
    iterasi++;
    const mid = Math.floor((low + high) / 2);
    titik.push({ tipe: 'mid', langkah: iSebelum, ungkap: iSebelum + 1, low, high, mid });

    const nilai = data[mid];
    const op = lambang(nilai, target);
    const iTengah = catat({
      aksi: 'tengah',
      baris: 3,
      data,
      sorot: { rentang: [low, high], tengah: mid, aktif: [mid], dilewati: diLuarRentang(n, low, high) },
      penanda: buatPenanda([
        [low, 'low'],
        [mid, 'mid'],
        [high, 'high'],
      ]),
      variabel: { low, high, mid, target },
      fase: `Iterasi ${iterasi}`,
      judul: 'Hitung Titik Tengah',
      kondisi: { teks: `${nilai} ${op} ${target}`, hasil: null },
      keterangan: `mid = (${low} + ${high}) div 2 = ${mid}. Bandingkan data[${mid}] = ${nilai} dengan target ${target}.`,
    });

    let arah = 'kiri';
    if (nilai === target) arah = 'ditemukan';
    else if (nilai < target) arah = 'kanan';
    titik.push({ tipe: 'arah', langkah: iTengah, ungkap: iTengah + 1, mid, nilai, arah, op, low, high });

    if (arah === 'ditemukan') {
      catat({
        aksi: 'ditemukan',
        baris: 5,
        data,
        sorot: { ditemukan: mid, dilewati: diLuarRentang(n, mid, mid) },
        penanda: buatPenanda([[mid, 'mid']]),
        variabel: { low, high, mid, target },
        fase: 'Selesai',
        judul: 'Target Ditemukan',
        kondisi: { teks: `${nilai} = ${target}`, hasil: true },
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
        penanda: buatPenanda([
          [low, 'low'],
          [high, 'high'],
        ]),
        variabel: { low, high, mid, target },
        fase: `Iterasi ${iterasi}`,
        judul: 'Geser ke Kanan',
        kondisi: { teks: `${nilai} < ${target}`, hasil: true },
        keterangan: `${nilai} < ${target}, jadi target pasti di sebelah kanan mid. low = mid + 1 = ${low}.`,
      });
    } else {
      high = mid - 1;
      iSebelum = catat({
        aksi: 'geser_kiri',
        baris: 9,
        data,
        sorot: { rentang: low <= high ? [low, high] : null, dilewati: diLuarRentang(n, low, high) },
        penanda: buatPenanda([
          [low, 'low'],
          [high, 'high'],
        ]),
        variabel: { low, high, mid, target },
        fase: `Iterasi ${iterasi}`,
        judul: 'Geser ke Kiri',
        kondisi: { teks: `${nilai} > ${target}`, hasil: true },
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
      fase: 'Selesai',
      judul: 'Rentang Kosong',
      kondisi: { teks: `${low} ≤ ${high}`, hasil: false },
      keterangan: `low (${low}) > high (${high}), rentang pencarian kosong. Target ${target} tidak ditemukan.`,
    });
  }

  return {
    langkah,
    hasil: { ditemukan: indeks !== -1, indeks, jumlahPerbandingan: iterasi },
    titik,
  };
}

const OPSI_ARAH = {
  ditemukan: { judul: 'Berhenti, target ditemukan', deskripsi: 'Hasil pencarian adalah indeks mid' },
  kanan: { judul: 'Cari di bagian kanan', deskripsi: 'low ← mid + 1' },
  kiri: { judul: 'Cari di bagian kiri', deskripsi: 'high ← mid − 1' },
};

const SYARAT_ARAH = {
  ditemukan: 'Syarat berhenti (data[mid] = target)',
  kanan: 'Syarat geser kanan (data[mid] < target)',
  kiri: 'Syarat geser kiri (data[mid] > target)',
};

export function buatSoal(t, { data, target, rng }) {
  const n = data.length;

  if (t.tipe === 'mid') {
    const { low, high, mid } = t;
    // Pengecoh: membulatkan ke atas, memakai low/high, atau lupa membagi dua.
    const pengecoh = [Math.ceil((low + high) / 2), mid + 1, mid - 1, low, high, low + high].filter((x) => x >= 0 && x < n);
    const susun = susunPilihan(mid, pengecoh, rng);
    if (!susun) return null;
    return rakitSoal({
      jenis: 'mid',
      level: 'besar',
      titik: t,
      judul: 'Berapa indeks mid berikutnya?',
      pertanyaan: `Rentang pencarian sekarang low = ${low} dan high = ${high}.`,
      opsi: susun.pilihan.map((x) => opsiPolos(`Indeks ${x}`)),
      jawaban: susun.jawaban,
      penjelasan: `mid = (${low} + ${high}) div 2 = ${mid}. Operasi div membagi lalu membulatkan ke bawah.`,
      petunjuk: 'Gunakan rumus mid = (low + high) div 2. Operasi div membagi lalu membulatkan ke bawah.',
      kondisi: { ekspresi: 'mid = (low + high) div 2', nilai: `(${low} + ${high}) div 2 = ${mid}`, hasil: null, syarat: null },
      tabel: [
        { label: 'low', nilai: low },
        { label: 'high', nilai: high },
        { label: 'mid', nilai: mid },
      ],
    });
  }

  if (t.tipe === 'arah') {
    const susun = susunPilihan(t.arah, ['ditemukan', 'kanan', 'kiri'], rng, 3);
    const penjelasan = {
      ditemukan: `data[${t.mid}] = ${t.nilai} sama dengan target, jadi pencarian berhenti.`,
      kanan: `${t.nilai} < ${target}. Karena data terurut, semua nilai di kiri mid lebih kecil dari target, jadi pencarian pindah ke kanan.`,
      kiri: `${t.nilai} > ${target}. Karena data terurut, semua nilai di kanan mid lebih besar dari target, jadi pencarian pindah ke kiri.`,
    }[t.arah];
    let tabel = [{ label: 'indeks hasil', nilai: t.mid }];
    if (t.arah === 'kanan') tabel = [{ label: 'low baru', nilai: t.mid + 1 }, { label: 'high', nilai: t.high }];
    if (t.arah === 'kiri') tabel = [{ label: 'low', nilai: t.low }, { label: 'high baru', nilai: t.mid - 1 }];
    return rakitSoal({
      jenis: 'arah',
      level: 'kecil',
      titik: t,
      judul: 'Apa yang terjadi selanjutnya?',
      pertanyaan: `data[${t.mid}] = ${t.nilai} dibandingkan dengan target ${target}.`,
      opsi: susun.pilihan.map((a) => OPSI_ARAH[a]),
      jawaban: susun.jawaban,
      penjelasan,
      petunjuk:
        'Data sudah terurut. Jika data[mid] lebih kecil dari target, semua nilai di kiri mid juga lebih kecil, jadi target pasti di kanan. Berlaku sebaliknya jika data[mid] lebih besar.',
      kondisi: {
        ekspresi: `data[mid] ${t.op} target`,
        nilai: `${t.nilai} ${t.op} ${target}`,
        hasil: true,
        syarat: SYARAT_ARAH[t.arah],
      },
      tabel,
    });
  }
  return null;
}
