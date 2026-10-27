// Komponen yang berkaitan dengan satu algoritma: ikon berwarna dan lencana status.
import { statusTampil } from '@/lib/bantu';
import type { ProgresAlgoritma } from '@/lib/tipe';
import { warna, warnaAlgoritma, warnaAlgoritmaBawaan } from '@/theme';
import { Chip, KotakIkon } from './Dasar';

export function IkonAlgoritma({ slug, ikon, ukuran = 56, aktif = false, redup = false }: { slug: string; ikon: string; ukuran?: number; aktif?: boolean; redup?: boolean }) {
  const w = warnaAlgoritma[slug] ?? warnaAlgoritmaBawaan;
  if (aktif) return <KotakIkon ikon={ikon} latar={warna.kuning} warnaIkon={warna.padaKuning} ukuran={ukuran} />;
  if (redup) return <KotakIkon ikon={ikon} latar={warna.permukaanSedang} warnaIkon={warna.teksRedup} ukuran={ukuran} />;
  return <KotakIkon ikon={ikon} latar={w.latar} warnaIkon={w.ikon} ukuran={ukuran} />;
}

/** Chip status: SELESAI, AKTIF, 45%, atau BELUM MULAI. */
export function ChipStatus({ progres, slugAktif }: { progres: ProgresAlgoritma | undefined; slugAktif: string | null }) {
  const s = statusTampil(progres, slugAktif);
  if (s.jenis === 'selesai') return <Chip teks="Selesai" ikon="check-circle" nada="hijau" />;
  if (s.jenis === 'aktif') return <Chip teks="Aktif" ikon="swap-horizontal" nada="kuning" />;
  if (s.jenis === 'persen') return <Chip teks={s.teks} ikon="circle-slice-3" nada="primer" />;
  return <Chip teks="Belum mulai" ikon="play-circle-outline" nada="netral" />;
}
