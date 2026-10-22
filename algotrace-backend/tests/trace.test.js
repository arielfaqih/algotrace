// Pengujian mesin tracing (tanpa server dan database).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buatTrace, buatTebakLangkah, TraceError, DAFTAR_ALGORITMA } from '../src/trace/index.js';
import { buatRng } from '../src/trace/utils.js';

/** Data acak yang bisa diulang, untuk menguji banyak kasus sekaligus. */
function dataAcak(seed, n) {
  const rng = buatRng(seed);
  return Array.from({ length: n }, () => Math.floor(rng() * 40) - 5);
}

test('bubble sort dan selection sort selalu menghasilkan data terurut', () => {
  for (let seed = 1; seed <= 200; seed++) {
    const data = dataAcak(seed, 3 + (seed % 8));
    const harapan = [...data].sort((a, b) => a - b);
    for (const slug of ['bubble-sort', 'selection-sort']) {
      const t = buatTrace(slug, { data });
      assert.deepEqual(t.hasil.data, harapan, `${slug} gagal untuk ${data}`);
      assert.deepEqual(t.langkah.at(-1).data, harapan);
      const n = data.length;
      assert.equal(t.hasil.jumlahPerbandingan, (n * (n - 1)) / 2);
    }
  }
});

test('linear search dan binary search menemukan indeks yang benar', () => {
  for (let seed = 1; seed <= 200; seed++) {
    const data = dataAcak(seed, 3 + (seed % 8));
    const target = seed % 3 === 0 ? 999 : data[seed % data.length]; // sesekali target tidak ada

    const linear = buatTrace('linear-search', { data, target });
    assert.equal(linear.hasil.indeks, data.indexOf(target));
    assert.equal(linear.hasil.jumlahPerbandingan, linear.hasil.indeks === -1 ? data.length : linear.hasil.indeks + 1);

    const binary = buatTrace('binary-search', { data, target });
    const terurut = binary.input.data;
    if (target === 999) assert.equal(binary.hasil.indeks, -1);
    else assert.equal(terurut[binary.hasil.indeks], target);
    assert.ok(binary.hasil.jumlahPerbandingan <= Math.floor(Math.log2(data.length)) + 1);
  }
});

test('setiap langkah memiliki nomor berurutan, data utuh, dan baris pseudocode yang valid', () => {
  for (const slug of Object.keys(DAFTAR_ALGORITMA)) {
    const t = buatTrace(slug, { data: [9, 4, 7, 1, 8, 2], target: 7 });
    t.langkah.forEach((l, i) => {
      assert.equal(l.nomor, i + 1);
      assert.equal(l.data.length, 6);
      assert.ok(l.baris === null || (l.baris >= 1 && l.baris <= t.pseudocode.length), `${slug} baris ${l.baris}`);
      assert.ok(typeof l.keterangan === 'string' && l.keterangan.length > 0);
    });
  }
});

test('binary search mengurutkan data yang belum terurut dan memberi catatan', () => {
  const t = buatTrace('binary-search', { data: [40, 4, 9, 13], target: 13 });
  assert.deepEqual(t.input.data, [4, 9, 13, 40]);
  assert.match(t.catatan, /diurutkan/);
  assert.equal(buatTrace('binary-search', { data: [1, 2, 3], target: 2 }).catatan, null);
});

test('soal Tebak Langkah valid untuk berbagai data dan seed', () => {
  for (let seed = 1; seed <= 100; seed++) {
    for (const slug of Object.keys(DAFTAR_ALGORITMA)) {
      const data = dataAcak(seed, 3 + (seed % 8));
      const jumlah = 1 + (seed % 15);
      const t = buatTebakLangkah(slug, { data, target: data[0] }, { seed, jumlah });
      assert.ok(t.soal.length >= 1 && t.soal.length <= jumlah, `${slug}: ${t.soal.length} soal`);
      let sebelumnya = -1;
      for (const s of t.soal) {
        assert.ok(s.jawaban >= 0 && s.jawaban < s.pilihan.length);
        assert.equal(new Set(s.pilihan).size, s.pilihan.length, `pilihan ganda: ${s.pilihan}`);
        assert.ok(s.tampilkanLangkah < s.ungkapLangkah && s.ungkapLangkah < t.langkah.length);
        assert.ok(s.tampilkanLangkah >= sebelumnya, 'soal harus urut sesuai jalannya algoritma');
        sebelumnya = s.tampilkanLangkah;
      }
    }
  }
});

test('seed yang sama menghasilkan soal yang sama', () => {
  const a = buatTebakLangkah('bubble-sort', { data: [6, 2, 9, 1, 5] }, { seed: 123 });
  const b = buatTebakLangkah('bubble-sort', { data: [6, 2, 9, 1, 5] }, { seed: 123 });
  assert.deepEqual(a.soal, b.soal);
});

test('jawaban soal Tebak Langkah sesuai dengan langkah yang diungkap', () => {
  const t = buatTebakLangkah('bubble-sort', { data: [6, 2, 9, 1, 5, 3] }, { seed: 9, jumlah: 15 });
  for (const s of t.soal) {
    const ungkap = t.langkah[s.ungkapLangkah];
    if (s.jenis === 'tukar') assert.equal(s.pilihan[s.jawaban] === 'Ya', ungkap.aksi === 'tukar');
    if (s.jenis === 'isi_setelah_putaran') assert.equal(s.pilihan[s.jawaban], `[${ungkap.data.join(', ')}]`);
  }
});

test('input tidak valid ditolak dengan pesan yang jelas', () => {
  assert.throws(() => buatTrace('bubble-sort', { data: [1, 2] }), TraceError);
  assert.throws(() => buatTrace('bubble-sort', { data: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] }), TraceError);
  assert.throws(() => buatTrace('bubble-sort', { data: [1, 2.5, 3] }), TraceError);
  assert.throws(() => buatTrace('bubble-sort', { data: [1, 2, 5000] }), TraceError);
  assert.throws(() => buatTrace('linear-search', { data: [1, 2, 3] }), /Target/);
  assert.throws(() => buatTrace('quick-sort', { data: [1, 2, 3] }), /tidak dikenal/);
  assert.throws(() => buatTebakLangkah('bubble-sort', { data: [3, 2, 1] }, { jumlah: 99 }), TraceError);
});
