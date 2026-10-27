// Layar sambutan: isi nama panggilan untuk mulai. Tanpa akun; progres tersimpan di HP.
import { useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BarisData } from '@/components/BarisData';
import { Chip, Tombol } from '@/components/Dasar';
import { Ikon } from '@/components/Ikon';
import { LogoLengkap } from '@/components/Logo';
import { Teks } from '@/components/Teks';
import { hitungIdElemen } from '@/lib/bantu';
import type { Trace } from '@/lib/tipe';
import { buatTrace } from '@/shared/trace';
import { useAplikasi } from '@/store/aplikasi';
import { bayangan, font, jarak, radius, warna } from '@/theme';

/** Kartu demo kecil: bubble sort yang berjalan sendiri sebagai pratinjau aplikasi. */
function DemoBubble() {
  const trace = useMemo(() => buatTrace('bubble-sort', { data: [29, 14, 35, 12] }) as unknown as Trace, []);
  const langkah = useMemo(() => trace.langkah.filter((l) => l.aksi === 'bandingkan' || l.aksi === 'tukar' || l.aksi === 'selesai'), [trace]);
  const id = useMemo(() => hitungIdElemen(trace.langkah), [trace]);
  const [i, setI] = useState(0);

  useEffect(() => {
    const pengatur = setInterval(() => setI((x) => (x + 1) % langkah.length), 1600);
    return () => clearInterval(pengatur);
  }, [langkah.length]);

  const l = langkah[i];
  const nomorAsli = trace.langkah.indexOf(l);
  const kondisi = l.kondisi;
  return (
    <View style={gaya.demo}>
      <View style={gaya.demoAtas}>
        <Chip teks={`Langkah ${i + 1}: ${l.judul}`} ikon="swap-horizontal" nada="kuning" huruf="biasa" />
        <Teks style={gaya.demoNama}>Bubble Sort</Teks>
      </View>
      <BarisData langkah={l} idElemen={id[nomorAsli]} lebarTersedia={280} />
      <View style={gaya.demoKode}>
        <View style={[gaya.titik, { backgroundColor: kondisi?.hasil ? warna.kuning : warna.kodeRedup }]} />
        <Teks style={gaya.demoKodeTeks} numberOfLines={1}>
          {kondisi ? `jika ${kondisi.teks}: tukar()` : 'data terurut ✓'}
        </Teks>
        {kondisi ? <Teks style={[gaya.demoHasil, { color: kondisi.hasil ? warna.kuning : warna.kodeRedup }]}>{kondisi.hasil ? 'TRUE' : 'FALSE'}</Teks> : null}
      </View>
    </View>
  );
}

export default function Sambutan() {
  const router = useRouter();
  const simpanNama = useAplikasi((s) => s.simpanNama);
  const [nama, setNama] = useState('');
  const siap = nama.trim().length >= 2;

  const mulai = async () => {
    if (!siap) return;
    await simpanNama(nama);
    router.replace('/');
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: warna.latar }} edges={['top', 'bottom']}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={gaya.isi} keyboardShouldPersistTaps="handled">
          <View style={gaya.merek}>
            <LogoLengkap lebar={300} />
          </View>
          <Chip teks="Edisi Siswa Kelas 10" ikon="check-decagram" nada="primer" besar huruf="biasa" style={{ alignSelf: 'center', marginTop: -6 }} />

          <DemoBubble />

          <View style={{ gap: 6 }}>
            <Teks style={gaya.judul}>Selamat datang di AlgoTrace</Teks>
            <Teks style={gaya.subjudul}>Latih menelusuri algoritma, satu langkah demi satu langkah.</Teks>
          </View>

          <View style={gaya.kartuNama}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Ikon nama="face-man-outline" ukuran={24} warna={warna.primer} />
              <Teks style={{ fontFamily: font.teksSedang, fontSize: 16, color: warna.teks }}>Nama panggilanmu</Teks>
            </View>
            <TextInput
              value={nama}
              onChangeText={setNama}
              placeholder="Contoh: Raditya"
              placeholderTextColor={warna.teksRedup}
              style={gaya.masukan}
              maxLength={40}
              autoCapitalize="words"
              returnKeyType="go"
              onSubmitEditing={mulai}
              accessibilityLabel="Nama panggilan"
            />
            <Tombol judul="Mulai Belajar" ikonKanan="arrow-right" nonaktif={!siap} onPress={mulai} />
            <Teks varian="kecil" rata="center">
              {siap ? `Halo, ${nama.trim()}! Siap menelusuri algoritma?` : 'Ketik nama panggilan untuk memulai'}
            </Teks>
          </View>

          <View style={gaya.kaki}>
            <Ikon nama="cloud-off-outline" ukuran={20} warna={warna.teksRedup} />
            <Teks varian="isiKecil" style={{ color: warna.teksRedup }}>
              Tanpa akun. Progresmu tersimpan di ponsel ini.
            </Teks>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const gaya = StyleSheet.create({
  isi: { padding: jarak.halaman, gap: 22, paddingTop: 28, maxWidth: 560, width: '100%', alignSelf: 'center' },
  merek: { alignItems: 'center' },
  demo: { backgroundColor: warna.putih, borderRadius: radius.kartu + 4, padding: 18, gap: 14, ...bayangan },
  demoAtas: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  demoNama: { fontFamily: font.mono, fontSize: 14, color: warna.teksRedup },
  demoKode: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: warna.kode, borderRadius: radius.besar, paddingHorizontal: 16, paddingVertical: 13 },
  titik: { width: 10, height: 10, borderRadius: 5 },
  demoKodeTeks: { fontFamily: font.mono, fontSize: 14, color: warna.kodeTeks, flex: 1 },
  demoHasil: { fontFamily: font.monoTebal, fontSize: 14 },
  judul: { fontFamily: font.judul, fontSize: 30, lineHeight: 36, color: warna.teks, textAlign: 'center', letterSpacing: -0.5 },
  subjudul: { fontFamily: font.teks, fontSize: 18, lineHeight: 27, color: warna.teksSekunder, textAlign: 'center', paddingHorizontal: 16 },
  kartuNama: { backgroundColor: warna.putih, borderRadius: radius.kartu + 4, padding: 18, gap: 14, ...bayangan },
  masukan: {
    backgroundColor: warna.permukaanRendah,
    borderRadius: radius.besar,
    borderWidth: 1,
    borderColor: warna.permukaanSedang,
    paddingHorizontal: 16,
    paddingVertical: 15,
    fontFamily: font.teks,
    fontSize: 17,
    color: warna.teks,
  },
  kaki: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 4 },
});
