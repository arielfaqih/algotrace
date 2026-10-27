// Panel kode gelap untuk pseudocode dan template program, dengan nomor baris
// dan sorotan pada baris yang sedang berjalan.
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { KATA_KUNCI_PSEUDOCODE } from '@/lib/bantu';
import { font, radius, warna } from '@/theme';
import { Teks } from './Teks';

const KATA_KUNCI_PROGRAM = [
  'def', 'for', 'in', 'range', 'if', 'else', 'elif', 'while', 'return', 'print', 'len',
  'int', 'void', 'const', 'using', 'namespace', 'include', 'vector', 'swap', 'cout', 'endl',
];

type Props = {
  baris: string[];
  barisAktif?: number | null; // dimulai dari 1
  jenis?: 'pseudocode' | 'program';
  kepala?: React.ReactNode;
  kaki?: React.ReactNode;
  tandaAktif?: boolean;
};

/** Memecah satu baris menjadi potongan teks berwarna. */
function warnai(baris: string, jenis: 'pseudocode' | 'program') {
  const kunci = jenis === 'pseudocode' ? KATA_KUNCI_PSEUDOCODE : KATA_KUNCI_PROGRAM;
  const komentar = jenis === 'program' ? baris.search(/(#(?!include)|\/\/)/) : -1;
  const kode = komentar >= 0 ? baris.slice(0, komentar) : baris;
  const potongan: { teks: string; warna?: string; kunci: string }[] = kode.split(/(\b[A-Za-z_]+\b)/).map((teks, i) => ({
    teks,
    warna: kunci.includes(teks) ? warna.kuning : undefined,
    kunci: `k${i}`,
  }));
  if (komentar >= 0) potongan.push({ teks: baris.slice(komentar), warna: warna.kodeRedup, kunci: 'komentar' });
  return potongan;
}

export function PanelKode({ baris, barisAktif = null, jenis = 'pseudocode', kepala, kaki, tandaAktif = true }: Props) {
  return (
    <View style={gaya.panel}>
      {kepala}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ minWidth: '100%' }}>
        <View style={{ minWidth: '100%', paddingVertical: 6 }}>
          {baris.map((isi, i) => {
            const aktif = barisAktif === i + 1;
            return (
              <View key={i} style={[gaya.baris, aktif && gaya.barisAktif]}>
                <Teks style={[gaya.nomor, aktif && { color: warna.kuning }]}>{i + 1}</Teks>
                <Teks style={[gaya.kode, aktif && { color: warna.kuning }]}>
                  {warnai(isi, jenis).map((p) => (
                    // Text bawaan (bukan Teks) agar mewarisi huruf dan warna dari baris.
                    <Text key={p.kunci} style={p.warna && !aktif ? { color: p.warna } : null}>
                      {p.teks}
                    </Text>
                  ))}
                </Teks>
                {aktif && tandaAktif ? (
                  <View style={gaya.chipAktif}>
                    <Teks style={gaya.chipAktifTeks}>AKTIF</Teks>
                  </View>
                ) : null}
              </View>
            );
          })}
        </View>
      </ScrollView>
      {kaki}
    </View>
  );
}

const gaya = StyleSheet.create({
  panel: { backgroundColor: warna.kode, borderRadius: radius.kartu, paddingVertical: 12, overflow: 'hidden' },
  baris: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 5, borderRadius: radius.sedang, marginHorizontal: 6 },
  barisAktif: { backgroundColor: warna.kodeSorot },
  nomor: { fontFamily: font.mono, fontSize: 13, color: warna.kodeRedup, width: 26 },
  kode: { fontFamily: font.mono, fontSize: 13.5, lineHeight: 21, color: warna.kodeTeks, flexShrink: 0, paddingRight: 8 },
  chipAktif: { marginLeft: 'auto', backgroundColor: warna.kuning, borderRadius: 6, paddingHorizontal: 7, paddingVertical: 2 },
  chipAktifTeks: { fontFamily: font.monoSemi, fontSize: 11, color: warna.padaKuning, letterSpacing: 0.5 },
});
