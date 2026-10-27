// Mesin tracing AlgoTrace (dipakai bersama oleh backend dan aplikasi mobile).
// - buatTrace(): langkah demi langkah untuk visualisasi.
// - buatTebakLangkah(): langkah yang sama ditambah soal "tebak langkah berikutnya".
// - buatLatihanAcak(): Tebak Langkah dengan data acak yang soalnya cukup banyak.
import * as linearSearch from './linear-search.js';
import * as binarySearch from './binary-search.js';
import * as bubbleSort from './bubble-sort.js';
import * as selectionSort from './selection-sort.js';
import { buatRng, pilihSoal, acak, acakAntara, rentang } from './utils.js';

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

export function butuhTarget(slug) {
  return ambilInfo(slug).butuhTarget;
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
 * @param {string} slug
 * @param {{ data: number[], target?: number }} input
 * @param {{ jumlah?: number, seed?: number }} [opsi]
 */
export function buatTebakLangkah(slug, input, { jumlah = 5, seed } = {}) {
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

/** Bilangan unik acak dari `dari` sampai `sampai`. */
function ambilUnik(rng, jumlah, dari, sampai) {
  return acak(rentang(dari, sampai), rng).slice(0, jumlah);
}

/** Nilai acak dari `dari` sampai `sampai` yang tidak ada di dalam data. */
function nilaiDiLuar(rng, data, dari, sampai) {
  return acak(rentang(dari, sampai), rng).find((x) => !data.includes(x));
}

/**
 * Satu set data latihan acak yang masuk akal untuk algoritma tertentu.
 * @param {string} slug
 * @param {() => number} rng - pembangkit angka acak dari buatRng()
 * @returns {{ data: number[], target?: number }}
 */
export function buatDataLatihan(slug, rng) {
  if (slug === 'bubble-sort' || slug === 'selection-sort') {
    let data;
    do data = ambilUnik(rng, 6, 1, 30);
    while (data.every((x, i) => i === 0 || data[i - 1] <= x));
    return { data };
  }
  if (slug === 'linear-search') {
    const data = ambilUnik(rng, 6, 1, 30);
    // Target biasanya ada di indeks 2 sampai 5 agar soalnya cukup banyak; kadang tidak ada sama sekali.
    const target = rng() < 0.8 ? data[acakAntara(rng, 2, 5)] : nilaiDiLuar(rng, data, 1, 30);
    return { data, target };
  }
  if (slug === 'binary-search') {
    const data = ambilUnik(rng, 8, 2, 60).sort((p, q) => p - q);
    const target = rng() < 0.8 ? data[acakAntara(rng, 0, 7)] : nilaiDiLuar(rng, data, 1, 61);
    return { data, target };
  }
  throw new TraceError(`Algoritma "${slug}" tidak dikenal.`);
}

/**
 * Tebak Langkah dengan data acak. Data dibuat ulang (paling banyak 30 kali)
 * sampai jumlah soal yang tersedia mencapai `jumlah`.
 * @param {string} slug
 * @param {{ jumlah?: number, seed?: number }} [opsi]
 */
export function buatLatihanAcak(slug, { jumlah = 5, seed } = {}) {
  const seedDipakai = Number.isInteger(seed) ? seed : Math.floor(Math.random() * 2147483647);
  const rng = buatRng(seedDipakai);
  let terbaik = null;
  for (let coba = 0; coba < 30; coba++) {
    const input = buatDataLatihan(slug, rng);
    const latihan = buatTebakLangkah(slug, input, { jumlah, seed: seedDipakai + coba });
    if (!terbaik || latihan.soal.length > terbaik.soal.length) terbaik = latihan;
    if (latihan.soal.length >= jumlah) break;
  }
  return terbaik;
}
