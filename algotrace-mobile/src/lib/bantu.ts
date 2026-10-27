// Fungsi bantu kecil yang dipakai beberapa layar.
import type { Langkah, ProgresAlgoritma } from './tipe';

/** "3 menit lalu", "kemarin", dan seterusnya. */
export function waktuRelatif(iso: string, sekarang = Date.now()): string {
  const detik = Math.max(0, Math.round((sekarang - Date.parse(iso)) / 1000));
  if (detik < 60) return 'baru saja';
  const menit = Math.floor(detik / 60);
  if (menit < 60) return `${menit} menit lalu`;
  const jam = Math.floor(menit / 60);
  if (jam < 24) return `${jam} jam lalu`;
  const hari = Math.floor(jam / 24);
  if (hari === 1) return 'kemarin';
  if (hari < 7) return `${hari} hari lalu`;
  return new Date(iso).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
}

/** 194 detik → "3 menit 14 detik" */
export function formatDurasi(detik: number): string {
  const m = Math.floor(detik / 60);
  const d = detik % 60;
  if (m === 0) return `${d} detik`;
  return d === 0 ? `${m} menit` : `${m} menit ${d} detik`;
}

/**
 * Identitas setiap kartu di setiap langkah, agar kartu bisa dianimasikan berpindah posisi.
 * Contoh: data [5, 2] lalu ditukar → identitas [0, 1] menjadi [1, 0].
 */
export function hitungIdElemen(langkah: Langkah[]): number[][] {
  if (langkah.length === 0) return [];
  let id = langkah[0].data.map((_, i) => i);
  return langkah.map((l) => {
    if (l.aksi === 'tukar' && l.sorot.tukar.length === 2) {
      const [a, b] = l.sorot.tukar;
      id = [...id];
      [id[a], id[b]] = [id[b], id[a]];
    }
    return id;
  });
}

/** Label singkat status langkah untuk chip di atas kartu data. */
export function labelAksi(aksi: string): { teks: string; nada: 'kuning' | 'hijau' | 'merah' | 'primer' | 'netral'; ikon: string } {
  switch (aksi) {
    case 'bandingkan':
    case 'tengah':
      return { teks: 'Sedang Dibandingkan', nada: 'kuning', ikon: 'compare-horizontal' };
    case 'tukar':
      return { teks: 'Ditukar', nada: 'kuning', ikon: 'swap-horizontal' };
    case 'tetap':
      return { teks: 'Tidak Berubah', nada: 'netral', ikon: 'equal' };
    case 'minimum_baru':
      return { teks: 'Minimum Baru', nada: 'primer', ikon: 'arrow-down-bold-circle-outline' };
    case 'ditemukan':
      return { teks: 'Ditemukan', nada: 'hijau', ikon: 'check-circle-outline' };
    case 'tidak_ditemukan':
      return { teks: 'Tidak Ditemukan', nada: 'merah', ikon: 'close-circle-outline' };
    case 'geser_kanan':
      return { teks: 'Geser ke Kanan', nada: 'primer', ikon: 'arrow-right' };
    case 'geser_kiri':
      return { teks: 'Geser ke Kiri', nada: 'primer', ikon: 'arrow-left' };
    case 'lanjut':
      return { teks: 'Lanjut', nada: 'netral', ikon: 'arrow-right' };
    case 'selesai':
    case 'putaran_selesai':
    case 'tetap_posisi':
      return { teks: 'Selesai', nada: 'hijau', ikon: 'check-circle-outline' };
    default:
      return { teks: 'Persiapan', nada: 'primer', ikon: 'play-circle-outline' };
  }
}

/** Kalimat aksi setelah kondisi diperiksa, mis. "5 > 1 → Tukar posisi!" */
export function akibatKondisi(slug: string, l: Langkah): string | null {
  if (!l.kondisi) return null;
  const { teks, hasil } = l.kondisi;
  if (slug === 'bubble-sort') return `${teks} → ${hasil ? 'Tukar posisi!' : 'Tidak ditukar'}`;
  if (slug === 'selection-sort') return `${teks} → ${hasil ? 'Minimum pindah' : 'Minimum tetap'}`;
  if (slug === 'linear-search') return `${teks} → ${hasil ? 'Ketemu!' : 'Lanjut'}`;
  if (slug === 'binary-search') {
    if (teks.includes(' = ')) return `${teks} → Ketemu!`;
    if (teks.includes(' < ')) return `${teks} → Cari di kanan`;
    if (teks.includes(' > ')) return `${teks} → Cari di kiri`;
  }
  return teks;
}

/** Status tampilan algoritma: SELESAI, AKTIF (sedang dibuka), persen, atau BELUM MULAI. */
export function statusTampil(p: ProgresAlgoritma | undefined, slugAktif: string | null) {
  if (!p || p.status === 'belum') {
    return slugAktif && p?.slug === slugAktif
      ? { jenis: 'aktif' as const, teks: 'Aktif' }
      : { jenis: 'belum' as const, teks: 'Belum Mulai' };
  }
  if (p.status === 'dikuasai') return { jenis: 'selesai' as const, teks: 'Selesai' };
  if (slugAktif === p.slug) return { jenis: 'aktif' as const, teks: 'Aktif' };
  return { jenis: 'persen' as const, teks: `${p.persen}%` };
}

/** Sapaan sesuai jam di HP. */
export function sapaan(tanggal = new Date()): string {
  const jam = tanggal.getHours();
  if (jam < 11) return 'Selamat pagi';
  if (jam < 15) return 'Selamat siang';
  if (jam < 18) return 'Selamat sore';
  return 'Selamat malam';
}

/** Kode warna baris pseudocode: kata kunci diberi warna kuning. */
export const KATA_KUNCI_PSEUDOCODE = ['untuk', 'dari', 'sampai', 'jika', 'tukar', 'dan', 'kembalikan', 'selama', 'selain', 'itu', 'div'];
