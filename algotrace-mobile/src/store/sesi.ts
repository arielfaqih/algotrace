// Hasil sesi latihan terakhir (Tebak Langkah atau Kuis), untuk ditampilkan di layar Hasil.
// Tidak disimpan ke HP karena hanya dipakai sesaat setelah sesi selesai.
import { create } from 'zustand';
import type { LencanaPengguna, Ringkasan } from '@/lib/tipe';

export type RincianJawaban = {
  judul: string;
  ringkas: string;
  benar: boolean;
  penjelasan: string;
  jawabanBenar: string;
};

export type HasilSesi = {
  mode: 'tebak' | 'kilat' | 'kuis';
  slug: string;
  namaAlgoritma: string;
  benar: number;
  total: number;
  durasiDetik: number;
  poin: number;
  rincian: RincianJawaban[];
  lencanaBaru: LencanaPengguna[];
  sebelum: Ringkasan;
  sesudah: Ringkasan;
  algoritmaDikuasai: boolean;
};

export const useSesi = create<{ hasil: HasilSesi | null; setHasil: (h: HasilSesi | null) => void }>()((set) => ({
  hasil: null,
  setHasil: (hasil) => set({ hasil }),
}));
