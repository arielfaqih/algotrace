// Semua konten belajar. Untuk menambah algoritma baru:
// 1) buat file konten di folder algoritma/, 2) buat modul trace di ../trace/,
// 3) daftarkan keduanya di sini dan di ../trace/index.js.
import linearSearch from './algoritma/linear-search.js';
import binarySearch from './algoritma/binary-search.js';
import bubbleSort from './algoritma/bubble-sort.js';
import selectionSort from './algoritma/selection-sort.js';
import daftarLencana from './lencana.js';
import { pseudocodeUntuk } from '../trace/index.js';

export { TIPS, KUTIPAN, tipsHariIni } from './tips.js';
export const LENCANA = daftarLencana;

/** Daftar algoritma lengkap, ditambah pseudocode dari mesin tracing. */
export const ALGORITMA = [linearSearch, binarySearch, bubbleSort, selectionSort]
  .map((a) => ({ ...a, pseudocode: pseudocodeUntuk(a.slug) }))
  .sort((a, b) => a.urutan - b.urutan);

export function cariAlgoritma(slug) {
  return ALGORITMA.find((a) => a.slug === slug) ?? null;
}

export const LABEL_KATEGORI = { pencarian: 'Pencarian', pengurutan: 'Pengurutan' };
