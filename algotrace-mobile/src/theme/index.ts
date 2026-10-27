// Token desain AlgoTrace, diambil dari file desain tim UI/UX.
// Ubah warna atau ukuran di sini, maka seluruh aplikasi ikut berubah.
import { Platform, type ViewStyle } from 'react-native';

export const warna = {
  // Latar dan permukaan
  latar: '#FAF8FF',
  putih: '#FFFFFF',
  permukaanRendah: '#F2F3FF',
  permukaanSedang: '#EAEDFF',
  permukaanTinggi: '#E3E7FC',
  varian: '#DEE2F6',
  garis: '#E1E3F2',

  // Indigo (warna utama)
  primer: '#24389C',
  primerTerang: '#3F51B5',
  primerGelap: '#172351',
  primerWadah: '#DEE0FF',

  // Teks
  teks: '#161B2A',
  teksSekunder: '#454652',
  teksRedup: '#757684',

  // Kuning (aksen, sedang aktif)
  kuning: '#FEB300',
  kuningWadah: '#FFDEAC',
  kuningLembut: '#FFEED5',
  padaKuning: '#6A4800',
  padaKuningWadah: '#604100',

  // Hijau (benar, selesai)
  hijau: '#006841',
  hijauWadah: '#92F7BE',
  hijauLembut: '#DBF8EC',
  padaHijau: '#004E2F',

  // Merah (salah, gagal)
  merah: '#BA1A1A',
  merahTua: '#93000A',
  merahWadah: '#FFDAD6',
  merahLembut: '#FCE6E7',
  merahSolid: '#C62929',

  // Panel kode
  kode: '#2B303F',
  kodeSorot: '#574C34',
  kodeTeks: '#E3E7FC',
  kodeRedup: '#878C9E',
} as const;

export const font = {
  judul: 'Outfit_700Bold',
  judulSemi: 'Outfit_600SemiBold',
  judulTebal: 'Outfit_800ExtraBold',
  teks: 'Inter_400Regular',
  teksSedang: 'Inter_500Medium',
  teksSemi: 'Inter_600SemiBold',
  teksTebal: 'Inter_700Bold',
  mono: 'JetBrainsMono_400Regular',
  monoSemi: 'JetBrainsMono_600SemiBold',
  monoTebal: 'JetBrainsMono_700Bold',
} as const;

export const radius = {
  kecil: 8,
  sedang: 12,
  besar: 16,
  kartu: 20,
  pil: 999,
} as const;

export const jarak = {
  halaman: 20, // jarak kiri-kanan halaman
  antarBagian: 24,
} as const;

/** Bayangan lembut untuk kartu. */
export const bayangan: ViewStyle = Platform.select({
  web: { boxShadow: '0 2px 10px rgba(36, 56, 156, 0.06)' } as ViewStyle,
  default: {
    shadowColor: '#24389C',
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
}) as ViewStyle;

/** Warna khas setiap algoritma (ikon dan bilah progres), sesuai desain. */
export const warnaAlgoritma: Record<string, { latar: string; ikon: string; bilah: string }> = {
  'linear-search': { latar: warna.hijauWadah, ikon: warna.padaHijau, bilah: warna.hijau },
  'binary-search': { latar: warna.permukaanTinggi, ikon: warna.primer, bilah: warna.primerTerang },
  'bubble-sort': { latar: warna.kuningWadah, ikon: warna.padaKuning, bilah: warna.kuning },
  'selection-sort': { latar: warna.permukaanSedang, ikon: warna.primerTerang, bilah: warna.primerTerang },
};

export const warnaAlgoritmaBawaan = { latar: warna.permukaanTinggi, ikon: warna.primer, bilah: warna.primerTerang };
