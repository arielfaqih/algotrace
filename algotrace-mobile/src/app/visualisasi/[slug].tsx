// Visualisasi langkah demi langkah: maju, mundur, putar otomatis, kecepatan, dan data sendiri.
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { BarisData } from '@/components/BarisData';
import { BilahProgres, Chip, Kartu, KotakIkon, Tombol, TombolIkon } from '@/components/Dasar';
import { HeaderHalaman } from '@/components/Header';
import { Ikon } from '@/components/Ikon';
import { GagalMemuat, Halaman } from '@/components/Keadaan';
import { LembarBawah } from '@/components/Modal';
import { PanelKode } from '@/components/PanelKode';
import { Teks } from '@/components/Teks';
import { akibatKondisi, hitungIdElemen, labelAksi } from '@/lib/bantu';
import type { Trace } from '@/lib/tipe';
import { LABEL_KATEGORI } from '@/shared/konten';
import { BATAS, buatDataLatihan, buatTrace, butuhTarget } from '@/shared/trace';
import { buatRng } from '@/shared/trace/utils';
import { useAlgoritma, useAplikasi } from '@/store/aplikasi';
import { font, radius, warna } from '@/theme';

const KECEPATAN = [1, 1.5, 2];
const JEDA_DASAR = 1400; // milidetik per langkah pada kecepatan 1x

/** Mengubah teks "5, 3, 8" menjadi [5, 3, 8]. */
function bacaAngka(teks: string): number[] {
  return teks
    .split(/[\s,;]+/)
    .filter(Boolean)
    .map((x) => Number(x));
}

export default function Visualisasi() {
  const { slug, lanjut } = useLocalSearchParams<{ slug: string; lanjut?: string }>();
  const router = useRouter();
  const algoritma = useAlgoritma(slug);
  const sesiAwal = useAplikasi((s) => s.sesiTerakhir);
  const progres = useAplikasi((s) => s.ringkasan.algoritma.find((a) => a.slug === slug));
  const catat = useAplikasi((s) => s.catat);
  const simpanSesi = useAplikasi((s) => s.simpanSesi);

  // Data awal: lanjutkan sesi terakhir jika diminta, selain itu pakai contoh dari materi.
  const lanjutkan = lanjut === '1' && sesiAwal?.slug === slug;
  const [input, setInput] = useState<{ data: number[]; target?: number } | null>(() =>
    lanjutkan && sesiAwal ? { data: sesiAwal.data, target: sesiAwal.target } : algoritma ? { ...algoritma.contoh } : null,
  );
  const [indeks, setIndeks] = useState(lanjutkan && sesiAwal ? sesiAwal.indeks : 0);
  const [main, setMain] = useState(false);
  const [kecepatan, setKecepatan] = useState(1);
  const [ubahData, setUbahData] = useState(false);
  const [bantuan, setBantuan] = useState(false);
  const [teksData, setTeksData] = useState('');
  const [teksTarget, setTeksTarget] = useState('');
  const [galatData, setGalatData] = useState<string | null>(null);
  const sudahSelesai = useRef(false);

  const trace = useMemo(() => {
    if (!input || !slug) return null;
    try {
      return buatTrace(slug, input) as unknown as Trace;
    } catch {
      return null;
    }
  }, [slug, input]);
  const idElemen = useMemo(() => (trace ? hitungIdElemen(trace.langkah) : []), [trace]);
  const jumlah = trace?.langkah.length ?? 0;
  const terakhir = indeks >= jumlah - 1;

  // Putar otomatis: berhenti sendiri di langkah terakhir.
  const memutar = main && !terakhir;
  useEffect(() => {
    if (!memutar) return;
    const pengatur = setTimeout(() => setIndeks((i) => Math.min(i + 1, jumlah - 1)), JEDA_DASAR / kecepatan);
    return () => clearTimeout(pengatur);
  }, [memutar, indeks, jumlah, kecepatan]);

  // Simpan posisi agar bisa dilanjutkan dari Beranda.
  useEffect(() => {
    if (!trace || !slug) return;
    const pengatur = setTimeout(
      () => simpanSesi({ slug, data: trace.input.data, target: trace.input.target, indeks, jumlahLangkah: jumlah, diperbarui: new Date().toISOString() }),
      400,
    );
    return () => clearTimeout(pengatur);
  }, [indeks, trace, slug, jumlah, simpanSesi]);

  // Catat "visualisasi selesai" sekali saat langkah terakhir tercapai.
  useEffect(() => {
    if (terakhir && jumlah > 0 && !sudahSelesai.current && !progres?.visualisasiSelesai && slug) {
      sudahSelesai.current = true;
      void catat({ jenis: 'visualisasi_selesai', algoritma: slug });
    }
  }, [terakhir, jumlah, progres?.visualisasiSelesai, slug, catat]);

  if (!algoritma || !trace || !slug) return <GagalMemuat />;

  const l = trace.langkah[Math.min(indeks, jumlah - 1)];
  const aksi = labelAksi(l.aksi);
  const akibat = akibatKondisi(slug, l);
  const pencarian = butuhTarget(slug);
  const variabel = Object.entries(l.variabel);

  const bukaUbahData = () => {
    setTeksData(trace.input.data.join(', '));
    setTeksTarget(trace.input.target !== undefined ? String(trace.input.target) : '');
    setGalatData(null);
    setUbahData(true);
  };
  const acakData = () => {
    const contoh = buatDataLatihan(slug, buatRng(Date.now() % 2147483647));
    setTeksData(contoh.data.join(', '));
    setTeksTarget(contoh.target !== undefined ? String(contoh.target) : '');
  };
  const terapkanData = () => {
    const data = bacaAngka(teksData);
    const target = pencarian ? Number(teksTarget) : undefined;
    try {
      if (data.some((x) => !Number.isFinite(x))) throw new Error('Data hanya boleh berisi angka yang dipisah koma.');
      if (pencarian && (teksTarget.trim() === '' || !Number.isFinite(target))) throw new Error('Target pencarian wajib diisi angka.');
      buatTrace(slug, { data, target });
      setInput({ data, target });
      setIndeks(0);
      setMain(false);
      sudahSelesai.current = false;
      setUbahData(false);
    } catch (err) {
      setGalatData(err instanceof Error ? err.message : String(err));
    }
  };

  return (
    <Halaman
      bawah
      header={
        <HeaderHalaman
          judul={algoritma.nama}
          tambahan={<Chip teks={LABEL_KATEGORI[algoritma.kategori]} ikon="tune-variant" />}
          kanan={<TombolIkon ikon="help-circle-outline" aksesLabel="Bantuan visualisasi" onPress={() => setBantuan(true)} />}
        />
      }>
      <View style={{ gap: 10 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
          <Chip teks={l.fase} ikon="sync" style={{ flexShrink: 1 }} />
          <Teks style={{ fontFamily: font.teksSedang, fontSize: 16, color: warna.teksSekunder }}>
            Langkah {indeks + 1} / {jumlah}
          </Teks>
        </View>
        <BilahProgres persen={((indeks + 1) / jumlah) * 100} tinggi={10} />
      </View>

      <Kartu style={{ gap: 14 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
          <Chip teks={aksi.teks} ikon={aksi.ikon as never} nada={aksi.nada} besar huruf="biasa" />
          {pencarian ? (
            <Chip teks={`Target ${trace.input.target}`} ikon="target" nada="primer" besar huruf="biasa" />
          ) : l.sorot.terurut.length > 0 ? (
            <Chip teks={`${l.sorot.terurut.length} Elemen Final`} ikon="check-circle-outline" nada="hijau" besar huruf="biasa" />
          ) : null}
        </View>
        <BarisData langkah={l} idElemen={idElemen[indeks]} />
        {l.kondisi ? (
          <View style={gaya.kondisi}>
            <Ikon nama="swap-horizontal" ukuran={20} warna={warna.primer} />
            <Teks style={gaya.kondisiTeks}>
              {l.kondisi.hasil === null ? 'Bandingkan' : l.kondisi.hasil ? 'Kondisi terpenuhi' : 'Kondisi tidak terpenuhi'}: {l.kondisi.teks}
            </Teks>
          </View>
        ) : null}
        {trace.catatan && indeks === 0 ? (
          <Teks varian="isiKecil" style={{ color: warna.primer }}>
            {trace.catatan}
          </Teks>
        ) : null}
      </Kartu>

      {terakhir ? (
        <Animated.View entering={FadeIn}>
          <Kartu latar={warna.hijauLembut} style={{ gap: 12 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <KotakIkon ikon="flag-checkered" latar={warna.hijau} warnaIkon={warna.putih} ukuran={48} bulat />
              <View style={{ flex: 1 }}>
                <Teks varian="subjudul" warna={warna.padaHijau}>
                  Visualisasi selesai!
                </Teks>
                <Teks varian="isiKecil">{l.keterangan}</Teks>
              </View>
            </View>
            <Tombol judul="Coba Tebak Langkah" ikonKanan="arrow-right" onPress={() => router.push(`/tebak/${slug}`)} />
          </Kartu>
        </Animated.View>
      ) : (
        <Kartu style={{ flexDirection: 'row', gap: 14 }}>
          <KotakIkon ikon="lightbulb-outline" latar={warna.kuningWadah} warnaIkon={warna.padaKuning} ukuran={48} bulat />
          <View style={{ flex: 1, gap: 6 }}>
            <Teks varian="subjudul">{l.judul}</Teks>
            <Teks varian="isi">{l.keterangan}</Teks>
            {akibat ? (
              <View style={gaya.akibat}>
                <Ikon nama="lightning-bolt-outline" ukuran={16} warna={warna.primer} />
                <Teks style={gaya.akibatTeks}>{akibat}</Teks>
              </View>
            ) : null}
          </View>
        </Kartu>
      )}

      <PanelKode
        baris={trace.pseudocode}
        barisAktif={l.baris}
        kepala={
          <View style={gaya.kepalaKode}>
            <Ikon nama="console" ukuran={20} warna={warna.kuning} />
            <Teks style={gaya.judulKode} numberOfLines={1}>
              PSEUDOCODE {algoritma.nama.toUpperCase()}
            </Teks>
            {l.baris ? <Chip teks={`Baris ${l.baris}`} ikon="play" nada="kuning" huruf="biasa" style={{ backgroundColor: warna.kuning }} /> : null}
          </View>
        }
        kaki={
          variabel.length > 0 ? (
            <View style={gaya.variabel}>
              <Teks style={gaya.labelVariabel}>VARIABEL</Teks>
              {variabel.map(([nama, nilai]) => (
                <View key={nama} style={gaya.chipVariabel}>
                  <Teks style={gaya.teksVariabel}>
                    {nama} = {nilai}
                  </Teks>
                </View>
              ))}
            </View>
          ) : null
        }
      />

      <Kartu style={{ gap: 16 }}>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Tombol judul="Mundur" ikonKiri="rewind" varian="sekunder" style={gaya.kontrol} nonaktif={indeks === 0} onPress={() => { setMain(false); setIndeks((i) => Math.max(0, i - 1)); }} />
          <Tombol
            judul={memutar ? 'Jeda' : terakhir ? 'Ulangi' : 'Putar'}
            ikonKiri={memutar ? 'pause' : terakhir ? 'replay' : 'play'}
            style={gaya.kontrol}
            onPress={() => {
              if (terakhir) {
                setIndeks(0);
                setMain(true);
              } else setMain(!memutar);
            }}
          />
          <Tombol judul="Maju" ikonKanan="fast-forward" varian="sekunder" style={gaya.kontrol} nonaktif={terakhir} onPress={() => { setMain(false); setIndeks((i) => Math.min(jumlah - 1, i + 1)); }} />
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Ikon nama="speedometer" ukuran={20} warna={warna.teksSekunder} />
            <Teks style={{ fontFamily: font.teksSedang, fontSize: 16, color: warna.teks }}>Kecepatan:</Teks>
          </View>
          <View style={gaya.kecepatan}>
            {KECEPATAN.map((k) => (
              <Pressable key={k} onPress={() => setKecepatan(k)} accessibilityRole="button" accessibilityState={{ selected: k === kecepatan }} style={[gaya.pilihKecepatan, k === kecepatan && { backgroundColor: warna.primer }]}>
                <Teks style={{ fontFamily: font.teksSemi, fontSize: 15, color: k === kecepatan ? warna.putih : warna.teksSekunder }}>{k}x</Teks>
              </Pressable>
            ))}
          </View>
        </View>
      </Kartu>

      <Kartu style={gaya.dataSendiri}>
        <View style={{ flex: 1 }}>
          <Teks varian="label" warna={warna.teksSekunder}>
            Data saat ini
          </Teks>
          <Teks varian="mono" numberOfLines={1}>
            [{trace.input.data.join(', ')}]{pencarian ? `  target ${trace.input.target}` : ''}
          </Teks>
        </View>
        <Tombol judul="Ubah Data" ikonKiri="pencil-outline" varian="sekunder" kecil onPress={bukaUbahData} />
      </Kartu>

      <LembarBawah terlihat={ubahData} onTutup={() => setUbahData(false)} judul="Coba data sendiri" ikon="pencil-outline" warnaJudul={warna.primer}>
        <View style={{ gap: 12, paddingBottom: 8 }}>
          <Teks varian="isiKecil">
            Isi {BATAS.minData} sampai {BATAS.maksData} angka bulat, dipisah koma.{slug === 'binary-search' ? ' Data akan diurutkan otomatis.' : ''}
          </Teks>
          <TextInput value={teksData} onChangeText={setTeksData} style={gaya.masukan} placeholder="Contoh: 5, 2, 8, 1, 9, 3" placeholderTextColor={warna.teksRedup} keyboardType="numbers-and-punctuation" accessibilityLabel="Data" />
          {pencarian ? (
            <TextInput value={teksTarget} onChangeText={setTeksTarget} style={gaya.masukan} placeholder="Target yang dicari" placeholderTextColor={warna.teksRedup} keyboardType="numbers-and-punctuation" accessibilityLabel="Target" />
          ) : null}
          {galatData ? (
            <Teks varian="isiKecil" warna={warna.merah}>
              {galatData}
            </Teks>
          ) : null}
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <Tombol judul="Acak" ikonKiri="dice-5-outline" varian="sekunder" style={{ flex: 1 }} onPress={acakData} />
            <Tombol judul="Terapkan" ikonKiri="check" style={{ flex: 1.4 }} onPress={terapkanData} />
          </View>
        </View>
      </LembarBawah>

      <LembarBawah terlihat={bantuan} onTutup={() => setBantuan(false)} judul="Cara membaca visualisasi" ikon="help-circle-outline" warnaJudul={warna.primer}>
        <View style={{ gap: 12, paddingBottom: 8 }}>
          {[
            { latar: warna.kuning, teks: 'Kuning: sedang dibandingkan atau baru ditukar.' },
            { latar: warna.hijau, teks: 'Hijau: sudah di posisi akhir (FIX) atau target ditemukan.' },
            { latar: warna.primerTerang, teks: 'Biru: indeks tengah (mid) pada binary search.' },
            { latar: warna.primerWadah, teks: 'Bergaris biru: minimum sementara pada selection sort.' },
            { latar: warna.permukaanTinggi, teks: 'Pudar: sudah tidak mungkin berisi target.' },
          ].map((b) => (
            <View key={b.teks} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <View style={{ width: 28, height: 28, borderRadius: 8, backgroundColor: b.latar }} />
              <Teks varian="isi" style={{ flex: 1 }}>
                {b.teks}
              </Teks>
            </View>
          ))}
          <Teks varian="isi">Baris pseudocode yang sedang berjalan disorot kuning. Nilai variabel terlihat di bawah pseudocode.</Teks>
        </View>
      </LembarBawah>
    </Halaman>
  );
}

const gaya = StyleSheet.create({
  kondisi: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, backgroundColor: warna.permukaanSedang, borderRadius: radius.besar, padding: 14 },
  kondisiTeks: { fontFamily: font.teksSedang, fontSize: 15.5, color: warna.teks, flexShrink: 1 },
  akibat: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', backgroundColor: warna.permukaanSedang, borderRadius: radius.kecil, paddingHorizontal: 12, paddingVertical: 7, marginTop: 4 },
  akibatTeks: { fontFamily: font.mono, fontSize: 14, color: warna.primer },
  kepalaKode: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 18, paddingBottom: 8 },
  judulKode: { fontFamily: font.mono, fontSize: 14, letterSpacing: 1, color: warna.kodeTeks, flex: 1 },
  variabel: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8, paddingHorizontal: 18, paddingTop: 10, marginTop: 6, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.08)' },
  labelVariabel: { fontFamily: font.monoSemi, fontSize: 11, letterSpacing: 1, color: warna.kodeRedup },
  chipVariabel: { backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3 },
  teksVariabel: { fontFamily: font.mono, fontSize: 13, color: warna.kodeTeks },
  kontrol: { flex: 1, paddingHorizontal: 4, gap: 4 },
  kecepatan: { flexDirection: 'row', backgroundColor: warna.permukaanSedang, borderRadius: radius.besar, padding: 4 },
  pilihKecepatan: { paddingHorizontal: 18, paddingVertical: 10, borderRadius: radius.sedang },
  dataSendiri: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  masukan: {
    backgroundColor: warna.permukaanRendah,
    borderRadius: radius.besar,
    borderWidth: 1,
    borderColor: warna.permukaanSedang,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontFamily: font.mono,
    fontSize: 16,
    color: warna.teks,
  },
});
