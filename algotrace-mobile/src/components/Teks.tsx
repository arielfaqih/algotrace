// Komponen teks dengan gaya tipografi dari desain.
// Contoh: <Teks varian="judulBesar">Progres Belajar</Teks>
import { Text, type TextProps, type TextStyle, StyleSheet } from 'react-native';
import { font, warna } from '@/theme';

export type VarianTeks =
  | 'judulBesar'
  | 'judul'
  | 'subjudul'
  | 'judulKartu'
  | 'isi'
  | 'isiKecil'
  | 'kecil'
  | 'label'
  | 'mono'
  | 'monoKecil';

type Props = TextProps & {
  varian?: VarianTeks;
  warna?: string;
  rata?: TextStyle['textAlign'];
};

export function Teks({ varian = 'isi', warna: warnaTeks, rata, style, ...props }: Props) {
  return (
    <Text
      {...props}
      style={[gaya[varian], warnaTeks ? { color: warnaTeks } : null, rata ? { textAlign: rata } : null, style]}
    />
  );
}

const gaya = StyleSheet.create({
  judulBesar: { fontFamily: font.judul, fontSize: 30, lineHeight: 36, color: warna.teks, letterSpacing: -0.5 },
  judul: { fontFamily: font.judul, fontSize: 22, lineHeight: 28, color: warna.teks, letterSpacing: -0.2 },
  subjudul: { fontFamily: font.judul, fontSize: 19, lineHeight: 24, color: warna.teks },
  judulKartu: { fontFamily: font.judulSemi, fontSize: 18, lineHeight: 23, color: warna.teks },
  isi: { fontFamily: font.teks, fontSize: 15, lineHeight: 22, color: warna.teksSekunder },
  isiKecil: { fontFamily: font.teks, fontSize: 14, lineHeight: 20, color: warna.teksSekunder },
  kecil: { fontFamily: font.teks, fontSize: 12.5, lineHeight: 17, color: warna.teksRedup },
  label: { fontFamily: font.teksSemi, fontSize: 12, lineHeight: 16, letterSpacing: 0.6, textTransform: 'uppercase', color: warna.primer },
  mono: { fontFamily: font.mono, fontSize: 14, lineHeight: 20, color: warna.teks },
  monoKecil: { fontFamily: font.mono, fontSize: 12, lineHeight: 16, color: warna.teksRedup },
});
