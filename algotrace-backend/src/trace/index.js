// Mesin tracing AlgoTrace.
// - buatTrace(): langkah demi langkah untuk visualisasi.
// - buatTebakLangkah(): langkah yang sama ditambah soal "tebak langkah berikutnya".
// Folder ini tidak memakai paket apa pun, sehingga bisa disalin ke proyek
// React Native dan dipakai saat offline.
import * as linearSearch from './linear-search.js';
import * as binarySearch from './binary-search.js';
import * as bubbleSort from './bubble-sort.js';
import * as selectionSort from './selection-sort.js';
import { buatRng, pilihSoal } from './utils.js';

export const DAFTAR_ALGORITMA = {
  'linear-search': { modul: linearSearch, butuhTarget: true, butuhTerurut: false },
  'binary-search': { modul: binarySearch, butuhTarget: true, butuhTerurut: true },
  'bubble-sort': { modul: bubbleSort, butuhTarget: false, butuhTerurut: false },
  'selection-sort': { modul: selectionSort, butuhTarget: false, butuhTerurut: false },
};

export const BATAS = {
  minData: 3,
  maksData: 10,
  minNilai: -99,
  maksNilai: 999,
  maksSoal: 15,
};

/** Kesalahan input yang bisa ditampilkan langsung ke pengguna. */
export class TraceError extends Error {
  constructor(pesan) {
    super(pesan);
    this.name = 'TraceError';
  }
}

export function pseudocodeUntuk(slug) {
  return ambilInfo(slug).modul.pseudocode;
}

function ambilInfo(slug) {
  const info = DAFTAR_ALGORITMA[slug];
  if (!info) throw new TraceError(`Algoritma "${slug}" tidak dikenal.`);
  return info;
}

function cekBilangan(nilai, nama) {
  if (!Number.isInteger(nilai) || nilai < BATAS.minNilai || nilai > BATAS.maksNilai) {
    throw new TraceError(`${nama} harus bilangan bulat dari ${BATAS.minNilai} sampai ${BATAS.maksNilai}.`);
  }
}

/** Memeriksa dan merapikan input. Binary search otomatis mengurutkan data. */
function siapkanInput(info, { data, target }) {
  if (!Array.isArray(data) || data.length < BATAS.minData || data.length > BATAS.maksData) {
    throw new TraceError(`Data harus berisi ${BATAS.minData} sampai ${BATAS.maksData} angka.`);
  }
  data.forEach((x, i) => cekBilangan(x, `data[${i}]`));

  let catatan = null;
  let siap = [...data];
  if (info.butuhTarget) {
    if (target === undefined || target === null) throw new TraceError('Target pencarian wajib diisi.');
    cekBilangan(target, 'Target');
  }
  if (info.butuhTerurut && siap.some((x, i) => i > 0 && siap[i - 1] > x)) {
    siap = siap.sort((p, q) => p - q);
    catatan = 'Data diurutkan dulu karena binary search hanya bekerja pada data yang terurut.';
  }
  return { data: siap, target: info.butuhTarget ? target : undefined, catatan };
}

/**
 * Membuat trace lengkap.
 * @param {string} slug - 'linear-search' | 'binary-search' | 'bubble-sort' | 'selection-sort'
 * @param {{ data: number[], target?: number }} input
 */
export function buatTrace(slug, input) {
  const info = ambilInfo(slug);
  const { data, target, catatan } = siapkanInput(info, input);
  const { langkah, hasil } = info.modul.jalankan(data, target);
  return {
    algoritma: slug,
    input: info.butuhTarget ? { data, target } : { data },
    catatan,
    pseudocode: info.modul.pseudocode,
    jumlahLangkah: langkah.length,
    langkah,
    hasil,
  };
}

/**
 * Membuat trace beserta soal Tebak Langkah.
 * Seed yang sama dengan input yang sama selalu menghasilkan soal yang sama.
 */
export function buatTebakLangkah(slug, input, { jumlah = 8, seed } = {}) {
  const info = ambilInfo(slug);
  const { data, target, catatan } = siapkanInput(info, input);
  if (!Number.isInteger(jumlah) || jumlah < 1 || jumlah > BATAS.maksSoal) {
    throw new TraceError(`Jumlah soal harus 1 sampai ${BATAS.maksSoal}.`);
  }
  const seedDipakai = Number.isInteger(seed) ? seed : Math.floor(Math.random() * 2147483647);
  const rng = buatRng(seedDipakai);

  const { langkah, hasil, titik } = info.modul.jalankan(data, target);
  const semuaSoal = titik.map((t) => info.modul.buatSoal(t, { data, target, rng })).filter(Boolean);
  const soal = pilihSoal(semuaSoal, jumlah).map(({ level, ...s }, i) => ({ id: `s${i + 1}`, ...s }));

  return {
    algoritma: slug,
    input: info.butuhTarget ? { data, target } : { data },
    catatan,
    seed: seedDipakai,
    pseudocode: info.modul.pseudocode,
    jumlahLangkah: langkah.length,
    langkah,
    hasil,
    soal,
  };
}
