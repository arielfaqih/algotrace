// Detail materi: ide, contoh data interaktif, pseudocode dan template program, fakta menarik.
import * as Clipboard from 'expo-clipboard';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import { Pressable, StyleSheet, View, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';
import { Chip, Kartu, KotakIkon, Tombol, TombolIkon } from '@/components/Dasar';
import { HeaderHalaman } from '@/components/Header';
import { Ikon } from '@/components/Ikon';
import { GagalMemuat, Halaman } from '@/components/Keadaan';
import { LembarBawah } from '@/components/Modal';
import { PanelKode } from '@/components/PanelKode';
import { Teks } from '@/components/Teks';
import type { Algoritma } from '@/lib/tipe';
import { LABEL_KATEGORI } from '@/shared/konten';
import { useAlgoritma, useAplikasi } from '@/store/aplikasi';
import { font, radius, warna } from '@/theme';

type Bahasa = 'pseudocode' | 'python' | 'cpp';
const LABEL_BAHASA: Record<Bahasa, string> = { pseudocode: 'Bahasa Natural', python: 'Python', cpp: 'C++' };
const NAMA_FILE: Record<Bahasa, string> = { pseudocode: '.algo', python: '.py', cpp: '.cpp' };

/** Kartu contoh data: ketuk kartu untuk membandingkan nilainya. */
function ContohData({ algoritma }: { algoritma: Algoritma }) {
  const { data, target } = algoritma.contoh;
  const pencarian = algoritma.kategori === 'pencarian';
  const [dipilih, setDipilih] = useState<number[]>([]);

  const ketuk = (i: number) => {
    if (pencarian) return setDipilih([i]);
    if (dipilih.length === 1 && Math.abs(dipilih[0] - i) === 1) return setDipilih([...dipilih, i].sort((a, b) => a - b));
    setDipilih([i]);
  };

  let pesan = pencarian
    ? `Target: ${target}. Ketuk satu kartu untuk membandingkannya dengan target.`
    : 'Array belum terurut. Ketuk dua kartu bersebelahan untuk membandingkan nilainya.';
  let berhasil = false;
  if (pencarian && dipilih.length === 1) {
    const x = data[dipilih[0]];
    berhasil = x === target;
    pesan = berhasil ? `data[${dipilih[0]}] = ${x} sama dengan target. Ketemu!` : `data[${dipilih[0]}] = ${x}, bukan ${target}. Coba kartu lain.`;
  } else if (!pencarian && dipilih.length === 2) {
    const [a, b] = dipilih;
    const besar = data[a] > data[b];
    berhasil = !besar;
    pesan = besar ? `${data[a]} > ${data[b]}, jadi posisinya perlu ditukar.` : `${data[a]} ≤ ${data[b]}, urutannya sudah benar.`;
  } else if (!pencarian && dipilih.length === 1) {
    pesan = `data[${dipilih[0]}] dipilih. Sekarang ketuk kartu di sebelahnya.`;
  }

  return (
    <Kartu style={{ gap: 14 }}>
      <Teks varian="isiKecil">{pencarian ? 'Ketuk kartu untuk mencari target:' : 'Ketuk dua kartu bersebelahan untuk membandingkan nilainya:'}</Teks>
      <View style={gaya.barisContoh}>
        {data.map((x, i) => {
          const aktif = dipilih.includes(i);
          return (
            <Pressable key={i} onPress={() => ketuk(i)} accessibilityRole="button" accessibilityLabel={`data ${i} bernilai ${x}`} style={{ alignItems: 'center', gap: 6, flex: 1, maxWidth: 64 }}>
              <View style={[gaya.kartuContoh, aktif && { backgroundColor: warna.kuning }]}>
                <Teks style={{ fontFamily: font.judul, fontSize: 26, color: aktif ? warna.padaKuning : warna.teks }}>{x}</Teks>
              </View>
              <Teks varian="monoKecil">[{i}]</Teks>
            </Pressable>
          );
        })}
      </View>
      <View style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-start' }}>
        <Ikon nama={berhasil ? 'check-circle-outline' : 'information-outline'} ukuran={20} warna={berhasil ? warna.hijau : warna.primerTerang} />
        <Teks varian="isiKecil" style={{ flex: 1 }}>
          {pesan}
        </Teks>
      </View>
    </Kartu>
  );
}

/** Kepala bagian kecil: ubin ikon + judul + elemen kanan. */
function KepalaBagian({ ikon, latar, warnaIkon, judul, kanan }: { ikon: string; latar: string; warnaIkon: string; judul: string; kanan?: React.ReactNode }) {
  return (
    <View style={gaya.kepalaBagian}>
      <KotakIkon ikon={ikon} latar={latar} warnaIkon={warnaIkon} ukuran={40} />
      <Teks varian="judul" style={{ flex: 1 }}>
        {judul}
      </Teks>
      {kanan}
    </View>
  );
}

export default function DetailMateri() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const router = useRouter();
  const algoritma = useAlgoritma(slug);
  const progres = useAplikasi((s) => s.ringkasan.algoritma.find((a) => a.slug === slug));
  const catat = useAplikasi((s) => s.catat);
  const [bahasa, setBahasa] = useState<Bahasa>('pseudocode');
  const [lengkap, setLengkap] = useState(false);
  const [tersalin, setTersalin] = useState(false);
  const sudahDicatat = useRef(false);

  if (!algoritma) return <GagalMemuat />;

  /** Materi dianggap selesai saat dibaca sampai bawah atau saat lanjut ke visualisasi/latihan. */
  const tandaiSelesai = () => {
    if (sudahDicatat.current || progres?.materiSelesai) return;
    sudahDicatat.current = true;
    void catat({ jenis: 'materi_selesai', algoritma: algoritma.slug });
  };
  const saatGulir = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const { layoutMeasurement, contentOffset, contentSize } = e.nativeEvent;
    if (layoutMeasurement.height + contentOffset.y >= contentSize.height - 120) tandaiSelesai();
  };

  const barisInti = algoritma.pseudocode.findIndex((b) => b.includes('jika')) + 1;
  const baris = bahasa === 'pseudocode' ? algoritma.pseudocode : algoritma.kode[bahasa].trimEnd().split('\n');
  const salin = async () => {
    await Clipboard.setStringAsync(bahasa === 'pseudocode' ? algoritma.pseudocode.join('\n') : algoritma.kode[bahasa]);
    setTersalin(true);
    setTimeout(() => setTersalin(false), 1500);
  };

  return (
    <Halaman
      bawah
      onScroll={saatGulir}
      scrollEventThrottle={200}
      header={
        <HeaderHalaman
          judul={algoritma.nama}
          tambahan={<Chip teks={LABEL_KATEGORI[algoritma.kategori]} ikon="tune-variant" />}
          kanan={<TombolIkon ikon="help-circle-outline" aksesLabel="Penjelasan lengkap" onPress={() => setLengkap(true)} />}
        />
      }>
      <View style={gaya.hero}>
        <View style={{ flex: 1, gap: 8 }}>
          <Chip teks="Informatika Kelas 10" ikon="school-outline" huruf="biasa" />
          <Teks varian="judul" style={{ fontSize: 24 }}>
            Algoritma {algoritma.nama}
          </Teks>
          <Teks varian="isiKecil">{algoritma.ringkasan}</Teks>
        </View>
        <KotakIkon ikon={algoritma.ikon} latar={warna.permukaanTinggi} warnaIkon={warna.primer} ukuran={60} />
      </View>

      <View style={{ gap: 12 }}>
        <KepalaBagian ikon="lightbulb-outline" latar={warna.kuningWadah} warnaIkon={warna.padaKuning} judul="Idenya" kanan={<Chip teks="Konsep dasar" ikon="head-lightbulb-outline" nada="netral" huruf="biasa" />} />
        <Kartu style={{ gap: 14 }}>
          <Teks style={{ fontFamily: font.teks, fontSize: 17, lineHeight: 26, color: warna.teks }}>{algoritma.idenya}</Teks>
          <Chip teks={`Prinsip: ${algoritma.prinsip}`} ikon="swap-horizontal" nada="kuning" besar huruf="biasa" />
          <Pressable onPress={() => setLengkap(true)} accessibilityRole="button">
            <Teks style={{ fontFamily: font.teksSemi, fontSize: 14, color: warna.primerTerang }}>Baca penjelasan lengkap →</Teks>
          </Pressable>
        </Kartu>
      </View>

      <View style={{ gap: 12 }}>
        <KepalaBagian
          ikon="code-brackets"
          latar={warna.permukaanTinggi}
          warnaIkon={warna.primer}
          judul="Contoh data"
          kanan={<Teks varian="monoKecil">n = {algoritma.contoh.data.length} elemen</Teks>}
        />
        <ContohData algoritma={algoritma} />
      </View>

      <View style={{ gap: 12 }}>
        <KepalaBagian ikon="code-tags" latar={warna.permukaanTinggi} warnaIkon={warna.primer} judul={bahasa === 'pseudocode' ? 'Pseudocode' : 'Template Program'} />
        <View style={gaya.pilihBahasa}>
          {(Object.keys(LABEL_BAHASA) as Bahasa[]).map((b) => (
            <Pressable key={b} onPress={() => setBahasa(b)} accessibilityRole="tab" accessibilityState={{ selected: b === bahasa }} style={[gaya.bahasa, b === bahasa && gaya.bahasaAktif]}>
              <Teks style={[gaya.bahasaTeks, b === bahasa && { color: warna.primer }]}>{LABEL_BAHASA[b]}</Teks>
            </Pressable>
          ))}
        </View>
        <PanelKode
          baris={baris}
          barisAktif={bahasa === 'pseudocode' ? barisInti : null}
          jenis={bahasa === 'pseudocode' ? 'pseudocode' : 'program'}
          tandaAktif={false}
          kepala={
            <View style={gaya.kepalaKode}>
              <View style={{ flexDirection: 'row', gap: 6 }}>
                {['#EF4444', '#F59E0B', '#6EE7B7'].map((w) => (
                  <View key={w} style={[gaya.lampu, { backgroundColor: w }]} />
                ))}
              </View>
              <Teks style={gaya.namaFile}>
                {algoritma.slug.replace('-', '_')}
                {NAMA_FILE[bahasa]}
              </Teks>
              <Pressable onPress={salin} accessibilityRole="button" accessibilityLabel="Salin kode" hitSlop={8} style={{ marginLeft: 'auto', flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                <Ikon nama={tersalin ? 'check' : 'content-copy'} ukuran={18} warna={warna.kodeTeks} />
                <Teks style={gaya.namaFile}>{tersalin ? 'Tersalin' : 'Salin'}</Teks>
              </Pressable>
            </View>
          }
        />
        {bahasa !== 'pseudocode' ? (
          <Teks varian="kecil">Template ini bisa langsung dijalankan. Ubah isi data dan target untuk mencoba kasus lain.</Teks>
        ) : null}
      </View>

      <View style={gaya.tahukah}>
        <KotakIkon ikon="lightning-bolt-outline" latar={warna.permukaanTinggi} warnaIkon={warna.primerTerang} ukuran={52} bulat />
        <View style={{ flex: 1, gap: 4 }}>
          <Teks style={{ fontFamily: font.teksSemi, fontSize: 16, color: warna.teks }}>Tahukah Kamu?</Teks>
          <Teks varian="isiKecil">{algoritma.tahukahKamu}</Teks>
        </View>
      </View>

      <View style={{ gap: 12 }}>
        <Tombol
          judul="Lihat Visualisasi"
          ikonKiri="eye-outline"
          onPress={() => {
            tandaiSelesai();
            router.push(`/visualisasi/${algoritma.slug}`);
          }}
        />
        <Tombol
          judul="Coba Tebak Langkah"
          ikonKiri="puzzle-outline"
          varian="sekunder"
          onPress={() => {
            tandaiSelesai();
            router.push(`/tebak/${algoritma.slug}`);
          }}
        />
      </View>

      <LembarBawah terlihat={lengkap} onTutup={() => setLengkap(false)} judul={`Penjelasan ${algoritma.nama}`} ikon="book-open-page-variant-outline" warnaJudul={warna.primer}>
        <View style={{ gap: 16, paddingBottom: 8 }}>
          {algoritma.materi.map((m) => (
            <View key={m.judul} style={{ gap: 4 }}>
              <Teks style={{ fontFamily: font.teksSemi, fontSize: 16, color: warna.teks }}>{m.judul}</Teks>
              <Teks varian="isi">{m.isi}</Teks>
            </View>
          ))}
          <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
            <Chip teks={`Terbaik ${algoritma.kompleksitas.terbaik}`} nada="hijau" huruf="biasa" />
            <Chip teks={`Rata-rata ${algoritma.kompleksitas.rataRata}`} nada="primer" huruf="biasa" />
            <Chip teks={`Terburuk ${algoritma.kompleksitas.terburuk}`} nada="kuning" huruf="biasa" />
          </View>
        </View>
      </LembarBawah>
    </Halaman>
  );
}

const gaya = StyleSheet.create({
  hero: { flexDirection: 'row', gap: 12, backgroundColor: warna.permukaanRendah, borderRadius: radius.kartu + 4, padding: 20 },
  kepalaBagian: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  barisContoh: { flexDirection: 'row', gap: 8, justifyContent: 'center' },
  kartuContoh: { width: '100%', aspectRatio: 0.95, borderRadius: radius.besar, backgroundColor: warna.permukaanRendah, alignItems: 'center', justifyContent: 'center' },
  pilihBahasa: { flexDirection: 'row', backgroundColor: warna.permukaanSedang, borderRadius: radius.sedang, padding: 4, gap: 4 },
  bahasa: { flex: 1, paddingVertical: 9, borderRadius: radius.kecil, alignItems: 'center' },
  bahasaAktif: { backgroundColor: warna.putih },
  bahasaTeks: { fontFamily: font.monoSemi, fontSize: 13, color: warna.teksSekunder },
  kepalaKode: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 18, paddingBottom: 10 },
  lampu: { width: 12, height: 12, borderRadius: 6 },
  namaFile: { fontFamily: font.mono, fontSize: 13, color: warna.kodeTeks },
  tahukah: { flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: warna.permukaanSedang, borderRadius: radius.kartu, padding: 18 },
});
