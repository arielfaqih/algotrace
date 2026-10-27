// Header aplikasi: versi tab (logo + judul) dan versi halaman (tombol kembali + judul).
import { useRouter } from 'expo-router';
import { type ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useAdaNotifikasiBaru } from '@/store/aplikasi';
import { font, jarak, warna } from '@/theme';
import { TombolIkon } from './Dasar';
import { Logo } from './Logo';
import { Teks } from './Teks';

function TombolProfil() {
  const router = useRouter();
  return <TombolIkon ikon="account-outline" aksesLabel="Profil" latar={warna.primer} warnaIkon={warna.putih} ukuran={46} onPress={() => router.push('/profil')} />;
}

/** Header di layar tab: logo, "AlgoTrace", nama tab, lonceng, dan profil. */
export function HeaderTab({ sub }: { sub: string }) {
  const router = useRouter();
  const adaBaru = useAdaNotifikasiBaru();
  return (
    <View style={gaya.header}>
      <Pressable style={gaya.merek} onPress={() => router.navigate('/')} accessibilityRole="button" accessibilityLabel="Beranda">
        <Logo ukuran={44} />
        <View>
          <Teks style={gaya.namaMerek}>AlgoTrace</Teks>
          <Teks style={gaya.sub}>{sub}</Teks>
        </View>
      </Pressable>
      <View style={gaya.kanan}>
        <TombolIkon ikon="bell-outline" aksesLabel="Notifikasi" titik={adaBaru} onPress={() => router.push('/notifikasi')} />
        <TombolProfil />
      </View>
    </View>
  );
}

/** Header di halaman dalam: tombol kembali, judul, elemen tambahan, dan profil. */
export function HeaderHalaman({ judul, tambahan, kanan, tanpaProfil }: { judul: string; tambahan?: ReactNode; kanan?: ReactNode; tanpaProfil?: boolean }) {
  const router = useRouter();
  const kembali = () => (router.canGoBack() ? router.back() : router.replace('/'));
  return (
    <View style={gaya.header}>
      <View style={gaya.kiri}>
        <TombolIkon ikon="arrow-left" aksesLabel="Kembali" onPress={kembali} />
        <Teks style={gaya.judulHalaman} numberOfLines={1}>
          {judul}
        </Teks>
        {tambahan}
      </View>
      <View style={gaya.kanan}>
        {kanan}
        {tanpaProfil ? null : <TombolProfil />}
      </View>
    </View>
  );
}

const gaya = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: jarak.halaman,
    paddingVertical: 10,
    backgroundColor: warna.putih,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: warna.garis,
  },
  merek: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  namaMerek: { fontFamily: font.judul, fontSize: 22, lineHeight: 24, color: warna.primer, letterSpacing: -0.3 },
  sub: { fontFamily: font.teksSedang, fontSize: 14, lineHeight: 17, color: warna.teksSekunder },
  kiri: { flexDirection: 'row', alignItems: 'center', gap: 6, flex: 1, marginLeft: -10 },
  judulHalaman: { fontFamily: font.judul, fontSize: 20, color: warna.teks, flexShrink: 1 },
  kanan: { flexDirection: 'row', alignItems: 'center', gap: 6 },
});
