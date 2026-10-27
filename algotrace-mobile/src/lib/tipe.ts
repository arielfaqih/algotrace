// Tipe data yang dipakai di seluruh aplikasi.
// Bentuknya sama dengan keluaran modul bersama (src/shared) dan API backend (docs/API.md).
import type { hitungProgres } from '@/shared/gamifikasi';

export type Kategori = 'pencarian' | 'pengurutan';

export type SoalKuis = {
  id: string;
  pertanyaan: string;
  pilihan: string[];
  kunci: number;
  pembahasan: string;
};

export type Algoritma = {
  slug: string;
  nama: string;
  kategori: Kategori;
  urutan: number;
  deskripsiSingkat: string;
  ringkasan: string;
  ikon: string;
  estimasiMenit: number;
  kompleksitas: { terbaik: string; rataRata: string; terburuk: string };
  contoh: { data: number[]; target?: number };
  idenya: string;
  prinsip: string;
  tahukahKamu: string;
  tipsKuis: string;
  kode: { python: string; cpp: string };
  materi: { judul: string; isi: string }[];
  pseudocode: string[];
  kuis: SoalKuis[];
};

export type Lencana = { kode: string; nama: string; deskripsi: string; ikon: string };

export type Konten = {
  versi: string;
  algoritma: Algoritma[];
  lencana: Lencana[];
  tips: string[];
  kutipan: string[];
};

export type Sorot = {
  aktif: number[];
  tukar: number[];
  terurut: number[];
  dilewati: number[];
  minimum: number | null;
  tengah: number | null;
  rentang: [number, number] | null;
  ditemukan: number | null;
};

export type Langkah = {
  nomor: number;
  aksi: string;
  fase: string;
  judul: string;
  baris: number | null;
  data: number[];
  sorot: Sorot;
  penanda: { indeks: number; teks: string }[];
  variabel: Record<string, number>;
  kondisi: { teks: string; hasil: boolean | null } | null;
  keterangan: string;
};

export type Trace = {
  algoritma: string;
  input: { data: number[]; target?: number };
  catatan: string | null;
  pseudocode: string[];
  jumlahLangkah: number;
  langkah: Langkah[];
  hasil: Record<string, unknown>;
};

export type SoalTebak = {
  id: string;
  jenis: string;
  tampilkanLangkah: number;
  ungkapLangkah: number;
  judul: string;
  pertanyaan: string;
  opsi: { judul: string; deskripsi: string | null }[];
  pilihan: string[];
  jawaban: number;
  penjelasan: string;
  petunjuk: string;
  kondisi: { ekspresi: string; nilai: string; hasil: boolean | null; syarat: string | null } | null;
  tabel: { label: string; nilai: number | string }[] | null;
};

export type LatihanTebak = Trace & { seed: number; soal: SoalTebak[] };

export type JenisAktivitas = 'materi_selesai' | 'visualisasi_selesai' | 'tebak_langkah' | 'kuis';

/** Satu catatan aktivitas belajar yang disimpan di HP. */
export type Aktivitas = {
  clientId: string;
  jenis: JenisAktivitas;
  algoritma: string;
  dilakukanPada: string;
  benar?: number;
  total?: number;
  skor?: number;
  durasiDetik?: number;
  jawaban?: { soalId: string; pilihan: number }[]; // hanya untuk kuis, dikirim ke server untuk dinilai ulang
  tersinkron?: boolean; // sudah terkirim ke server
};

export type HasilProgres = ReturnType<typeof hitungProgres>;
export type Ringkasan = HasilProgres['ringkasan'];
export type ProgresAlgoritma = Ringkasan['algoritma'][number];
export type LencanaPengguna = Ringkasan['lencana'][number];

/** Sesi visualisasi terakhir, untuk kartu "Sedang Berjalan" di Beranda. */
export type SesiVisualisasi = {
  slug: string;
  data: number[];
  target?: number;
  indeks: number;
  jumlahLangkah: number;
  diperbarui: string;
};

export type Akun = {
  token: string;
  pengguna: { id: number; nama: string; email: string };
  terakhirSinkron: string | null;
};
