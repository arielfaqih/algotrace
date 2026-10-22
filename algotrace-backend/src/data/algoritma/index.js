// Daftar semua algoritma. Untuk menambah algoritma baru:
// 1) buat file konten di folder ini, 2) buat modul trace di src/trace/,
// 3) daftarkan keduanya di sini dan di src/trace/index.js.
import linearSearch from './linear-search.js';
import binarySearch from './binary-search.js';
import bubbleSort from './bubble-sort.js';
import selectionSort from './selection-sort.js';

export default [linearSearch, binarySearch, bubbleSort, selectionSort];
