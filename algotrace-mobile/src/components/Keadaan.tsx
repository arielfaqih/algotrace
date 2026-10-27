// Keadaan khusus layar: memuat (kerangka), gagal memuat, dan pembungkus halaman.
import { useRouter } from 'expo-router';
import { useEffect, type ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View, type ScrollViewProps } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAplikasi } from '@/store/aplikasi';
import { font, jarak, radius, warna } from '@/theme';
import { Chip, Kartu, Tombol, TombolIkon } from './Dasar';
import { Ikon } from './Ikon';
import { Logo } from './Logo';
import { Teks } from './Teks';

/** Pembungkus halaman: area aman + latar + gulir. */
export function Halaman({
  children,
  header,
  gulir = true,
  bawah,
  ...props
}: { children: ReactNode; header?: ReactNode; gulir?: boolean; bawah?: boolean } & ScrollViewProps) {
  return (
    <SafeAreaView style={gaya.halaman} edges={bawah ? ['top', 'bottom'] : ['top']}>
      {header}
      {/* Menjaga kolom isian tetap terlihat saat keyboard muncul (Android cukup dengan komponen ini saja). */}
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        {gulir ? (
          <ScrollView contentContainerStyle={gaya.isi} keyboardShouldPersistTaps="handled" {...props}>
            {children}
          </ScrollView>
        ) : (
          children
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

/** Balok abu-abu berdenyut untuk kerangka memuat. */
function Balok({ lebar, tinggi = 14, bulat = 8, warnaBalok = warna.permukaanTinggi }: { lebar: number | `${number}%`; tinggi?: number; bulat?: number; warnaBalok?: string }) {
  const kedip = useSharedValue(1);
  useEffect(() => {
    kedip.value = withRepeat(withTiming(0.55, { duration: 700 }), -1, true);
  }, [kedip]);
  const animasi = useAnimatedStyle(() => ({ opacity: kedip.value }));
  return <Animated.View style={[{ width: lebar, height: tinggi, borderRadius: bulat, backgroundColor: warnaBalok }, animasi]} />;
}

const IKON_KERANGKA = ['text-search', 'swap-vertical', 'call-split', 'format-list-numbered'];

/** Layar memuat sesuai desain "Materi Algoritma — Menyiapkan materi untukmu". */
export function MateriMemuat() {
  const kutipan = useAplikasi((s) => s.konten.kutipan[0]);
  return (
    <View style={{ gap: 18 }}>
      <View style={gaya.heroMemuat}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <Chip teks="Sinkronisasi data" ikon="sync" />
          <View style={gaya.kotakTerminal}>
            <Ikon nama="console" ukuran={26} warna={warna.primer} />
          </View>
        </View>
        <Teks varian="judulBesar">Materi Algoritma</Teks>
        <Teks varian="isi">Menyiapkan materi untukmu •••</Teks>
        <View style={gaya.kutipan}>
          <Ikon nama="lightbulb-outline" ukuran={22} warna={warna.padaKuning} />
          <Teks style={gaya.kutipanTeks} numberOfLines={1}>
            &quot;{kutipan}&quot;
          </Teks>
        </View>
      </View>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        {[1, 2, 3].map((i) => (
          <View key={i} style={[gaya.chipKerangka, i === 1 && { backgroundColor: warna.permukaanTinggi }]}>
            <Balok lebar={70} tinggi={12} warnaBalok={i === 1 ? '#A9B1E2' : warna.varian} />
          </View>
        ))}
      </View>
      <View style={gaya.cariKerangka}>
        <Ikon nama="magnify" ukuran={22} warna={warna.teksRedup} />
        <Balok lebar="55%" tinggi={12} warnaBalok={warna.varian} />
      </View>
      {IKON_KERANGKA.map((ikon, i) => (
        <Kartu key={ikon} style={{ gap: 14 }}>
          <View style={{ flexDirection: 'row', gap: 14 }}>
            <View style={gaya.ikonKerangka}>
              <Ikon nama={ikon} ukuran={24} warna="#B4BBE3" />
            </View>
            <View style={{ flex: 1, gap: 9 }}>
              <Balok lebar="60%" tinggi={14} />
              <Balok lebar="85%" tinggi={10} warnaBalok={warna.permukaanSedang} />
              <Balok lebar="45%" tinggi={10} warnaBalok={warna.permukaanSedang} />
            </View>
          </View>
          <Balok lebar="100%" tinggi={7} warnaBalok={i === 1 ? '#F2CC7A' : i === 3 ? warna.permukaanSedang : '#B4BBE3'} />
        </Kartu>
      ))}
      <View style={{ alignItems: 'center', gap: 6, marginTop: 6 }}>
        <View style={gaya.kodeBulat}>
          <Ikon nama="xml" ukuran={20} warna={warna.primer} />
        </View>
        <Teks varian="isiKecil" warna={warna.teks}>
          AlgoTrace • Kelas 10 Informatika
        </Teks>
        <Teks varian="isiKecil">Menyiapkan kode simulasi & tabel trace variabel...</Teks>
      </View>
    </View>
  );
}

/** Layar memuat sederhana (logo berdenyut) untuk layar selain Materi. */
export function MemuatSederhana() {
  return (
    <View style={[gaya.tengahPenuh, { gap: 14 }]}>
      <Logo ukuran={64} />
      <Teks varian="isi">Menyiapkan data belajarmu...</Teks>
    </View>
  );
}

/** Layar "Data belum bisa dimuat" sesuai desain. */
export function GagalMemuat() {
  const router = useRouter();
  const muat = useAplikasi((s) => s.muat);
  return (
    <SafeAreaView style={gaya.halaman} edges={['top', 'bottom']}>
      <View style={gaya.headerGagal}>
        <TombolIkon ikon="chevron-left" aksesLabel="Kembali" onPress={() => (router.canGoBack() ? router.back() : undefined)} />
        <Teks style={{ fontFamily: font.judul, fontSize: 20, color: warna.teks }}>AlgoTrace</Teks>
        <TombolIkon ikon="account-outline" aksesLabel="Profil" latar={warna.permukaanTinggi} warnaIkon={warna.primer} onPress={() => router.push('/profil')} />
      </View>
      <ScrollView contentContainerStyle={{ flexGrow: 1, padding: jarak.halaman, justifyContent: 'space-between', gap: 24 }}>
        <View style={{ alignItems: 'center', gap: 14, marginTop: 40 }}>
          <Chip teks="Sinkronisasi" ikon="cloud-off-outline" nada="merah" besar style={{ alignSelf: 'center' }} />
          <View style={gaya.cincinLuar}>
            <View style={gaya.cincinDalam}>
              <View style={gaya.silang}>
                <Ikon nama="close" ukuran={44} warna={warna.putih} />
              </View>
            </View>
          </View>
          <Teks varian="judulBesar" rata="center">
            Data belum bisa dimuat
          </Teks>
          <Teks varian="isi" rata="center" style={{ color: '#64748B', maxWidth: 320 }}>
            Ada masalah saat membaca data di ponselmu. Coba muat ulang.
          </Teks>
          <Kartu style={gaya.catatan}>
            <View style={gaya.ikonCatatan}>
              <Ikon nama="lightbulb" ukuran={20} warna="#D97706" />
            </View>
            <Teks style={{ flex: 1, fontFamily: font.teksSemi, fontSize: 15, lineHeight: 22, color: warna.teksSekunder }}>
              <Teks style={{ fontFamily: font.teksTebal, color: warna.teks }}>Catatan: </Teks>
              Progres belajarmu tetap aman tersimpan di ponsel ini.
            </Teks>
          </Kartu>
        </View>
        <View style={{ gap: 12 }}>
          <Tombol judul="Coba Lagi" ikonKiri="refresh" varian="primerTerang" onPress={() => void muat()} />
          <Tombol judul="Kembali ke Beranda" ikonKiri="home-outline" varian="garis" onPress={() => router.replace('/')} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const gaya = StyleSheet.create({
  halaman: { flex: 1, backgroundColor: warna.latar },
  isi: { padding: jarak.halaman, paddingBottom: 40, gap: jarak.antarBagian },
  tengahPenuh: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 80 },
  heroMemuat: { backgroundColor: '#E6E9FB', borderRadius: radius.kartu + 4, padding: 20, gap: 10 },
  kotakTerminal: { width: 56, height: 56, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.6)', alignItems: 'center', justifyContent: 'center' },
  kutipan: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: warna.putih, borderRadius: radius.besar, padding: 14, marginTop: 6 },
  kutipanTeks: { flex: 1, fontFamily: font.teks, fontStyle: 'italic', fontSize: 15, color: warna.teksSekunder },
  chipKerangka: { height: 52, paddingHorizontal: 22, borderRadius: radius.pil, backgroundColor: warna.permukaanSedang, justifyContent: 'center' },
  cariKerangka: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: warna.permukaanRendah, borderRadius: radius.besar, padding: 18 },
  ikonKerangka: { width: 56, height: 56, borderRadius: 16, backgroundColor: warna.permukaanTinggi, alignItems: 'center', justifyContent: 'center' },
  kodeBulat: { width: 44, height: 44, borderRadius: 22, backgroundColor: warna.permukaanTinggi, alignItems: 'center', justifyContent: 'center' },
  headerGagal: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 12, paddingVertical: 8, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: warna.garis },
  cincinLuar: { width: 190, height: 190, borderRadius: 95, backgroundColor: warna.merahLembut, alignItems: 'center', justifyContent: 'center', marginVertical: 10 },
  cincinDalam: { width: 140, height: 140, borderRadius: 70, backgroundColor: '#FEE2E2', borderWidth: 4, borderColor: '#FDF2F2', alignItems: 'center', justifyContent: 'center' },
  silang: { width: 78, height: 78, borderRadius: 39, backgroundColor: warna.merahSolid, borderWidth: 4, borderColor: warna.putih, alignItems: 'center', justifyContent: 'center' },
  catatan: { flexDirection: 'row', alignItems: 'center', gap: 14, alignSelf: 'stretch', marginTop: 10 },
  ikonCatatan: { width: 40, height: 40, borderRadius: 12, backgroundColor: '#FFFBEB', borderWidth: 1, borderColor: '#FDE68A', alignItems: 'center', justifyContent: 'center' },
});
