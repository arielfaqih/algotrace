// Fungsi bantu untuk mesin tracing.
// Folder src/shared/ dipakai bersama oleh backend dan aplikasi mobile,
// jadi tidak boleh memakai paket atau API khusus Node.js.

/**
 * Pembangkit angka acak yang bisa diulang (seeded, algoritma mulberry32).
 * Seed yang sama selalu menghasilkan urutan angka yang sama.
 */
export function buatRng(seed) {
  let a = seed >>> 0;
  return function rng() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Bilangan bulat acak dari `dari` sampai `sampai` (inklusif). */
export function acakAntara(rng, dari, sampai) {
  return dari + Math.floor(rng() * (sampai - dari + 1));
}

/** Mengacak urutan array (Fisher–Yates) tanpa mengubah array aslinya. */
export function acak(array, rng) {
  const hasil = [...array];
  for (let i = hasil.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [hasil[i], hasil[j]] = [hasil[j], hasil[i]];
  }
  return hasil;
}

/** [5, 3, 8] → "[5, 3, 8]" */
export function formatData(data) {
  return `[${data.join(', ')}]`;
}

/** Daftar bilangan bulat dari `dari` sampai `sampai` (inklusif). */
export function rentang(dari, sampai) {
  const hasil = [];
  for (let i = dari; i <= sampai; i++) hasil.push(i);
  return hasil;
}

/** Indeks 0..n-1 yang berada di luar rentang [low, high]. */
export function diLuarRentang(n, low, high) {
  return rentang(0, n - 1).filter((i) => i < low || i > high);
}

/**
 * Label penunjuk di bawah kartu, misalnya [[1, 'j=1'], [2, 'j+1=2']].
 * Label pada indeks yang sama digabung: [[3, 'low'], [3, 'mid']] → 'low, mid'.
 */
export function buatPenanda(daftar) {
  const peta = new Map();
  for (const [indeks, teks] of daftar) {
    if (!Number.isInteger(indeks) || indeks < 0) continue;
    peta.set(indeks, peta.has(indeks) ? `${peta.get(indeks)}, ${teks}` : teks);
  }
  return [...peta].map(([indeks, teks]) => ({ indeks, teks }));
}

const SOROT_KOSONG = {
  aktif: [], // indeks yang sedang dibandingkan atau diperiksa
  tukar: [], // indeks yang baru saja ditukar
  terurut: [], // indeks yang sudah berada di posisi akhirnya
  dilewati: [], // indeks yang sudah tidak mungkin berisi target
  minimum: null, // indeks minimum sementara (selection sort)
  tengah: null, // indeks mid (binary search)
  rentang: null, // [low, high] rentang pencarian aktif (binary search)
  ditemukan: null, // indeks tempat target ditemukan
};

/**
 * Membuat pencatat langkah. Setiap langkah adalah satu "frame" visualisasi:
 * isi data, bagian yang disorot, label penunjuk, nilai variabel,
 * baris pseudocode yang berjalan, kondisi yang diperiksa, dan keterangan.
 */
export function buatPencatat() {
  const langkah = [];
  function catat({
    aksi,
    baris = null,
    data,
    sorot = {},
    variabel = {},
    penanda = [],
    fase,
    judul,
    kondisi = null,
    keterangan,
  }) {
    langkah.push({
      nomor: langkah.length + 1,
      aksi,
      fase,
      judul,
      baris,
      data: [...data],
      sorot: { ...SOROT_KOSONG, ...sorot },
      penanda,
      variabel: { ...variabel },
      kondisi,
      keterangan,
    });
    return langkah.length - 1; // indeks langkah ini di dalam array
  }
  return { langkah, catat };
}

/**
 * Menyusun pilihan jawaban: jawaban benar ditambah pengecoh unik
 * (diambil sesuai urutan prioritas), lalu urutannya diacak.
 * Mengembalikan null jika tidak ada pengecoh yang berbeda dari jawaban.
 */
export function susunPilihan(benar, pengecoh, rng, maks = 4) {
  const kunci = (x) => JSON.stringify(x);
  const terpakai = new Set([kunci(benar)]);
  const unik = [];
  for (const p of pengecoh) {
    const k = kunci(p);
    if (!terpakai.has(k)) {
      terpakai.add(k);
      unik.push(p);
    }
  }
  if (unik.length === 0) return null;
  const semua = acak([benar, ...unik.slice(0, maks - 1)], rng);
  return { pilihan: semua, jawaban: semua.findIndex((p) => kunci(p) === kunci(benar)) };
}

/**
 * Menyusun satu soal Tebak Langkah dalam format yang sama untuk semua algoritma.
 * - opsi: [{ judul, deskripsi }] untuk ditampilkan sebagai kartu pilihan.
 * - pilihan: hanya judul opsi (format lama, tetap disediakan).
 * - kondisi: logika yang diperiksa, ditampilkan sebagai "logika penelusuran".
 * - tabel: nilai-nilai penting yang ditampilkan setelah menjawab.
 */
export function rakitSoal({ jenis, level, titik, judul, pertanyaan, opsi, jawaban, penjelasan, petunjuk, kondisi = null, tabel = null }) {
  return {
    jenis,
    level,
    tampilkanLangkah: titik.langkah,
    ungkapLangkah: titik.ungkap,
    judul,
    pertanyaan,
    opsi,
    pilihan: opsi.map((o) => o.judul),
    jawaban,
    penjelasan,
    petunjuk,
    kondisi,
    tabel,
  };
}

/** Opsi tanpa deskripsi, misalnya untuk pilihan berupa angka. */
export const opsiPolos = (judul) => ({ judul, deskripsi: null });

/** Mengambil k elemen yang tersebar merata dari sebuah array. */
function ambilMerata(array, k) {
  if (k <= 0) return [];
  if (array.length <= k) return [...array];
  if (k === 1) return [array[0]];
  return Array.from({ length: k }, (_, i) => array[Math.round((i * (array.length - 1)) / (k - 1))]);
}

/**
 * Memilih paling banyak `jumlah` soal. Soal tingkat "putaran" (besar)
 * diutamakan sampai separuh kuota, sisanya soal per langkah (kecil)
 * yang tersebar merata. Urutan akhir mengikuti jalannya algoritma.
 */
export function pilihSoal(soal, jumlah) {
  if (soal.length <= jumlah) return soal;
  const besar = soal.filter((s) => s.level === 'besar');
  const kecil = soal.filter((s) => s.level !== 'besar');
  const kuotaBesar = Math.min(besar.length, Math.max(Math.ceil(jumlah / 2), jumlah - kecil.length));
  return [...ambilMerata(besar, kuotaBesar), ...ambilMerata(kecil, jumlah - kuotaBesar)].sort(
    (a, b) => a.tampilkanLangkah - b.tampilkanLangkah,
  );
}
