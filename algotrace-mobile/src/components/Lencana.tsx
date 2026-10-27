// Gambar lencana dari tim UI/UX (PNG @1x/@2x/@3x, sumber di assets/sumber-svg).
// Desain baru menyediakan 4 gambar. Lencana lain tetap memakai ikon MaterialCommunityIcons.
import { Image, type ImageSourcePropType } from 'react-native';
import { warna } from '@/theme';
import { KotakIkon } from './Dasar';

type PasanganGambar = { terbuka: ImageSourcePropType; terkunci: ImageSourcePropType };

// Kunci = kode lencana di src/shared/konten/lencana.js. Nilai = gambar dari desain yang paling sesuai.
const GAMBAR_LENCANA: Record<string, PasanganGambar> = {
  // Bendera
  'langkah-pertama': {
    terbuka: require('@/assets/images/lencana/langkah-pertama.png'),
    terkunci: require('@/assets/images/lencana/langkah-pertama-terkunci.png'),
  },
  // Kaca pembesar ("Master Linear" di desain)
  'ahli-pencarian': {
    terbuka: require('@/assets/images/lencana/master-linear.png'),
    terkunci: require('@/assets/images/lencana/master-linear-terkunci.png'),
  },
  // Mahkota dan batang terurut ("Raja Sortir" di desain)
  'ahli-pengurutan': {
    terbuka: require('@/assets/images/lencana/raja-sortir.png'),
    terkunci: require('@/assets/images/lencana/raja-sortir-terkunci.png'),
  },
  // Api ("Streak 7 Hari" di desain)
  'rajin-berlatih': {
    terbuka: require('@/assets/images/lencana/streak-7-hari.png'),
    terkunci: require('@/assets/images/lencana/streak-7-hari-terkunci.png'),
  },
};

/** Gambar lencana dari desain, atau null jika lencana ini belum punya gambar. */
export function gambarLencana(kode: string, diperoleh = true): ImageSourcePropType | null {
  const g = GAMBAR_LENCANA[kode];
  if (!g) return null;
  return diperoleh ? g.terbuka : g.terkunci;
}

type Props = {
  kode: string;
  ikon: string;
  diperoleh?: boolean;
  /** Ukuran gambar lencana. Ikon cadangan memakai ukuranIkon. */
  ukuran?: number;
  ukuranIkon?: number;
  bulat?: boolean;
};

/**
 * Gambar lencana jika ada, selain itu ikon di dalam kotak berwarna.
 * Gambar punya ruang kosong di tepinya, jadi digambar lebih besar (ukuran) tetapi memakai
 * tempat seluas ikon cadangan (ukuranIkon), agar teks dan chip di sebelahnya tetap sejajar.
 */
export function IkonLencana({ kode, ikon, diperoleh = true, ukuran = 64, ukuranIkon = 52, bulat = false }: Props) {
  const gambar = gambarLencana(kode, diperoleh);
  if (gambar) {
    const lebihan = Math.max(0, ukuran - ukuranIkon) / 2;
    return <Image source={gambar} style={{ width: ukuran, height: ukuran, margin: -lebihan }} resizeMode="contain" />;
  }
  return (
    <KotakIkon
      ikon={ikon}
      latar={diperoleh ? warna.kuningWadah : warna.permukaanSedang}
      warnaIkon={diperoleh ? warna.padaKuning : warna.teksRedup}
      ukuran={ukuranIkon}
      bulat={bulat}
    />
  );
}
