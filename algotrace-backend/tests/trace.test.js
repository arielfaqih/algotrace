// Pengujian mesin tracing (tanpa server dan database).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buatTrace, buatTebakLangkah, buatLatihanAcak, buatDataLatihan, TraceError, DAFTAR_ALGORITMA } from '../src/shared/trace/index.js';
import { buatRng } from '../src/shared/trace/utils.js';

const SLUG = Object.keys(DAFTAR_ALGORITMA);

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

test('setiap langkah lengkap: nomor, fase, judul, penanda, dan baris pseudocode yang valid', () => {
  for (const slug of SLUG) {
    const t = buatTrace(slug, { data: [9, 4, 7, 1, 8, 2], target: 7 });
    t.langkah.forEach((l, i) => {
      assert.equal(l.nomor, i + 1);
      assert.equal(l.data.length, 6);
      assert.ok(l.baris === null || (l.baris >= 1 && l.baris <= t.pseudocode.length), `${slug} baris ${l.baris}`);
      assert.ok(l.fase && l.judul && l.keterangan, `${slug} langkah ${l.nomor} kurang lengkap`);
      assert.ok(Array.isArray(l.penanda));
      for (const p of l.penanda) assert.ok(p.indeks >= 0 && p.indeks < 6 && p.teks);
      assert.equal(new Set(l.penanda.map((p) => p.indeks)).size, l.penanda.length, 'penanda pada indeks yang sama harus digabung');
      if (l.kondisi) assert.ok(typeof l.kondisi.teks === 'string' && [true, false, null].includes(l.kondisi.hasil));
    });
  }
});

test('kondisi pada langkah perbandingan sesuai hasilnya', () => {
  const bubble = buatTrace('bubble-sort', { data: [5, 2, 8] });
  const [pertama, kedua] = bubble.langkah.filter((l) => l.aksi === 'bandingkan');
  assert.deepEqual(pertama.kondisi, { teks: '5 > 2', hasil: true });
  assert.deepEqual(kedua.kondisi, { teks: '5 > 8', hasil: false });
  assert.deepEqual(pertama.penanda, [
    { indeks: 0, teks: 'j=0' },
    { indeks: 1, teks: 'j+1=1' },
  ]);
});

test('binary search mengurutkan data yang belum terurut dan memberi catatan', () => {
  const t = buatTrace('binary-search', { data: [40, 4, 9, 13], target: 13 });
  assert.deepEqual(t.input.data, [4, 9, 13, 40]);
  assert.match(t.catatan, /diurutkan/);
  assert.equal(buatTrace('binary-search', { data: [1, 2, 3], target: 2 }).catatan, null);
});

test('soal Tebak Langkah valid untuk berbagai data dan seed', () => {
  for (let seed = 1; seed <= 100; seed++) {
    for (const slug of SLUG) {
      const data = dataAcak(seed, 3 + (seed % 8));
      const jumlah = 1 + (seed % 15);
      const t = buatTebakLangkah(slug, { data, target: data[0] }, { seed, jumlah });
      assert.ok(t.soal.length >= 1 && t.soal.length <= jumlah, `${slug}: ${t.soal.length} soal`);
      let sebelumnya = -1;
      for (const s of t.soal) {
        assert.ok(s.jawaban >= 0 && s.jawaban < s.opsi.length);
        assert.deepEqual(s.pilihan, s.opsi.map((o) => o.judul));
        assert.equal(new Set(s.pilihan).size, s.pilihan.length, `pilihan ganda: ${s.pilihan}`);
        assert.ok(s.judul && s.pertanyaan && s.penjelasan && s.petunjuk, `${slug} ${s.jenis} kurang lengkap`);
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
  assert.deepEqual(buatLatihanAcak('selection-sort', { seed: 7 }), buatLatihanAcak('selection-sort', { seed: 7 }));
});

test('jawaban soal Tebak Langkah sesuai dengan langkah yang diungkap', () => {
  for (let seed = 1; seed <= 30; seed++) {
    const t = buatTebakLangkah('bubble-sort', { data: dataAcak(seed, 7) }, { seed, jumlah: 15 });
    for (const s of t.soal) {
      const ungkap = t.langkah[s.ungkapLangkah];
      const jawaban = s.opsi[s.jawaban].judul;
      if (s.jenis === 'tukar') {
        assert.equal(jawaban.startsWith('Tukar'), ungkap.aksi === 'tukar');
        assert.equal(s.kondisi.hasil, ungkap.aksi === 'tukar');
        assert.equal(Boolean(s.tabel), ungkap.aksi === 'tukar');
      }
      if (s.jenis === 'isi_setelah_putaran') assert.equal(jawaban, `[${ungkap.data.join(', ')}]`);
    }
  }
  const sel = buatTebakLangkah('selection-sort', { data: [29, 10, 14, 37, 13] }, { seed: 1, jumlah: 15 });
  for (const s of sel.soal.filter((x) => x.jenis === 'pindah_minimum')) {
    assert.equal(s.opsi[s.jawaban].judul.startsWith('Pindah'), s.kondisi.hasil);
  }
});

test('data latihan acak masuk akal dan selalu cukup untuk 5 soal', () => {
  for (const slug of SLUG) {
    for (let seed = 1; seed <= 100; seed++) {
      const rng = buatRng(seed);
      const { data, target } = buatDataLatihan(slug, rng);
      assert.equal(new Set(data).size, data.length, 'data latihan tidak boleh berisi nilai kembar');
      if (slug === 'binary-search') assert.deepEqual(data, [...data].sort((a, b) => a - b));
      if (DAFTAR_ALGORITMA[slug].butuhTarget) assert.ok(Number.isInteger(target));
      assert.equal(buatLatihanAcak(slug, { seed, jumlah: 5 }).soal.length, 5);
    }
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
