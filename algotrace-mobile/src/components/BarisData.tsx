// Deretan kartu angka untuk visualisasi dan Tebak Langkah.
// Warna kartu mengikuti `sorot` dari mesin tracing; label di bawah kartu dari `penanda`.
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { LinearTransition } from 'react-native-reanimated';
import type { Langkah } from '@/lib/tipe';
import { font, radius, warna } from '@/theme';
import { Ikon } from './Ikon';
import { Teks } from './Teks';

type Props = {
  langkah: Langkah;
  idElemen?: number[]; // identitas kartu agar perpindahan posisi dianimasikan
  lebarTersedia?: number; // lebar area kartu; bawaan: lebar layar dikurangi jarak halaman
  tampilkanPanah?: boolean;
};

type Gaya = { latar: string; teks: string; garis?: string; redup?: boolean; besar?: boolean; centang?: boolean };

function gayaKartu(l: Langkah, i: number): Gaya {
  const s = l.sorot;
  if (s.ditemukan === i) return { latar: warna.hijau, teks: warna.putih, besar: true, centang: true };
  if (s.terurut.includes(i)) return { latar: warna.hijau, teks: warna.putih, centang: true };
  if (s.tukar.includes(i)) return { latar: warna.kuning, teks: warna.padaKuning, besar: true };
  if (s.aktif.includes(i)) return { latar: warna.kuning, teks: warna.padaKuning, besar: true };
  if (s.tengah === i) return { latar: warna.primerTerang, teks: warna.putih, besar: true };
  if (s.minimum === i) return { latar: warna.primerWadah, teks: warna.primer, garis: warna.primerTerang };
  if (s.dilewati.includes(i)) return { latar: warna.permukaanRendah, teks: warna.teksRedup, redup: true };
  return { latar: warna.permukaanRendah, teks: warna.teks };
}

export function BarisData({ langkah, idElemen, lebarTersedia, tampilkanPanah = true }: Props) {
  const { width } = useWindowDimensions();
  const n = langkah.data.length;
  const celah = n > 7 ? 5 : 8;
  const lebar = Math.min(lebarTersedia ?? Math.min(width, 520) - 2 * 20 - 2 * 18, 520);
  const ukuran = Math.max(28, Math.min(64, Math.floor((lebar - celah * (n - 1)) / n)));
  const ukuranAngka = ukuran >= 52 ? 30 : ukuran >= 40 ? 24 : 18;
  const penanda = new Map(langkah.penanda.map((p) => [p.indeks, p.teks]));
  const rentang = langkah.sorot.rentang;

  return (
    <View style={{ alignItems: 'center' }}>
      <View style={[gaya.baris, { gap: celah }]}>
        {langkah.data.map((nilai, i) => {
          const g = gayaKartu(langkah, i);
          const label = penanda.get(i);
          const aktif = langkah.sorot.aktif.includes(i) || langkah.sorot.tukar.includes(i);
          const dalamRentang = rentang ? i >= rentang[0] && i <= rentang[1] : false;
          return (
            <Animated.View key={idElemen ? idElemen[i] : i} layout={LinearTransition.duration(320)} style={{ width: ukuran, alignItems: 'center' }}>
              <View style={{ height: 18, justifyContent: 'flex-end' }}>
                {tampilkanPanah && aktif ? <Ikon nama="arrow-down" ukuran={16} warna={warna.padaKuning} /> : null}
              </View>
              <View
                style={[
                  gaya.kartu,
                  {
                    width: ukuran,
                    height: g.besar ? ukuran * 1.08 : ukuran,
                    backgroundColor: g.latar,
                    opacity: g.redup ? 0.45 : 1,
                    borderRadius: Math.min(radius.besar, ukuran * 0.28),
                  },
                  g.garis ? { borderWidth: 2, borderColor: g.garis } : null,
                ]}>
                <Teks style={{ fontFamily: font.judul, fontSize: ukuranAngka, color: g.teks }}>{nilai}</Teks>
                {g.centang ? (
                  <View style={gaya.centang}>
                    <Ikon nama="check-circle-outline" ukuran={14} warna={warna.hijauWadah} />
                  </View>
                ) : null}
              </View>
              <View style={[gaya.garisRentang, { backgroundColor: dalamRentang ? warna.primerTerang : 'transparent' }]} />
              <Teks
                style={[gaya.indeks, label ? { color: aktif ? warna.padaKuning : warna.primer, fontFamily: font.monoSemi } : null, g.centang && !label ? { color: warna.hijau } : null]}
                numberOfLines={2}>
                {label ?? `[${i}]`}
              </Teks>
              {g.centang && !label ? <Teks style={gaya.fix}>FIX</Teks> : null}
            </Animated.View>
          );
        })}
      </View>
    </View>
  );
}

const gaya = StyleSheet.create({
  baris: { flexDirection: 'row', alignItems: 'flex-start' },
  kartu: { alignItems: 'center', justifyContent: 'center' },
  centang: { position: 'absolute', top: 3, right: 3 },
  garisRentang: { height: 3, width: '80%', borderRadius: 2, marginTop: 5 },
  indeks: { fontFamily: font.mono, fontSize: 12, lineHeight: 16, color: warna.teksRedup, marginTop: 3, textAlign: 'center' },
  fix: { fontFamily: font.monoSemi, fontSize: 11, color: warna.hijau },
});
