// Daftar materi: target mingguan, filter kategori, dan kartu setiap algoritma.
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { ChipStatus, IkonAlgoritma } from '@/components/Algoritma';
import { BilahProgres, Chip, Kartu, KartuTips, KotakIkon } from '@/components/Dasar';
import { HeaderTab } from '@/components/Header';
import { Ikon } from '@/components/Ikon';
import { Halaman, MateriMemuat } from '@/components/Keadaan';
import { Teks } from '@/components/Teks';
import type { Kategori } from '@/lib/tipe';
import { LABEL_KATEGORI } from '@/shared/konten';
import { useAplikasi } from '@/store/aplikasi';
import { font, radius, warna } from '@/theme';

type Filter = 'semua' | Kategori;
const FILTER: { kunci: Filter; label: string }[] = [
  { kunci: 'semua', label: 'Semua' },
  { kunci: 'pencarian', label: 'Pencarian' },
  { kunci: 'pengurutan', label: 'Pengurutan' },
];

export default function Materi() {
  const router = useRouter();
  const status = useAplikasi((s) => s.status);
  const konten = useAplikasi((s) => s.konten);
  const ringkasan = useAplikasi((s) => s.ringkasan);
  const slugAktif = useAplikasi((s) => s.sesiTerakhir?.slug ?? null);
  const [filter, setFilter] = useState<Filter>('semua');
  const progres = new Map(ringkasan.algoritma.map((a) => [a.slug, a]));
  const daftar = konten.algoritma.filter((a) => filter === 'semua' || a.kategori === filter);
  const { selesai, target } = ringkasan.targetMingguan;

  return (
    <Halaman header={<HeaderTab sub="Materi" />}>
      {status === 'memuat' ? (
        <MateriMemuat />
      ) : (
        <>
          <View style={{ gap: 4 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <Teks varian="judulBesar">Materi</Teks>
              {ringkasan.streak.jumlah > 0 ? <Chip teks={`${ringkasan.streak.jumlah} hari streak`} ikon="fire" nada="kuning" besar /> : null}
            </View>
            <Teks varian="isi">Pilih algoritma yang mau dipelajari.</Teks>
          </View>

          <View style={gaya.target}>
            <KotakIkon ikon="flag-outline" latar={warna.primerTerang} warnaIkon={warna.putih} ukuran={52} bulat />
            <View style={{ flex: 1 }}>
              <Teks style={{ fontFamily: font.teksSemi, fontSize: 16, color: warna.teks }}>Target Mingguan</Teks>
              <Teks varian="isiKecil">
                {selesai} dari {target} materi ditelusuri
              </Teks>
            </View>
            <View style={{ width: 90 }}>
              <BilahProgres persen={(100 * selesai) / Math.max(target, 1)} tinggi={10} />
            </View>
          </View>

          <View style={{ flexDirection: 'row', gap: 10, flexWrap: 'wrap' }}>
            {FILTER.map((f) => {
              const aktif = f.kunci === filter;
              return (
                <Pressable
                  key={f.kunci}
                  onPress={() => setFilter(f.kunci)}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: aktif }}
                  style={[gaya.filter, aktif && gaya.filterAktif]}>
                  <Teks style={[gaya.filterTeks, aktif && { color: warna.putih }]}>{f.label}</Teks>
                </Pressable>
              );
            })}
          </View>

          <View style={{ gap: 14 }}>
            {daftar.map((a) => {
              const p = progres.get(a.slug);
              return (
                <Kartu key={a.slug} onPress={() => router.push(`/materi/${a.slug}`)} aksesLabel={`Materi ${a.nama}`} style={{ gap: 14 }}>
                  <View style={{ flexDirection: 'row', gap: 16 }}>
                    <IkonAlgoritma slug={a.slug} ikon={a.ikon} ukuran={58} />
                    <View style={{ flex: 1, gap: 4 }}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                        <Teks varian="subjudul" style={{ flex: 1 }} numberOfLines={1}>
                          {a.nama}
                        </Teks>
                        <ChipStatus progres={p} slugAktif={slugAktif} />
                      </View>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                        <Teks varian="isi" style={{ flex: 1 }} numberOfLines={1}>
                          {a.deskripsiSingkat}
                        </Teks>
                        <Ikon nama="chevron-right" ukuran={22} warna={warna.teksRedup} />
                      </View>
                    </View>
                  </View>
                  <View style={gaya.meta}>
                    <Ikon nama="clock-outline" ukuran={18} warna={warna.teksSekunder} />
                    <Teks varian="isiKecil">{a.estimasiMenit} menit</Teks>
                    <View style={gaya.titik} />
                    <View style={gaya.kompleksitas}>
                      <Teks style={{ fontFamily: font.mono, fontSize: 13, color: warna.teks }}>{a.kompleksitas.terburuk}</Teks>
                    </View>
                    <View style={gaya.titik} />
                    <Teks varian="isiKecil">{LABEL_KATEGORI[a.kategori]}</Teks>
                  </View>
                </Kartu>
              );
            })}
          </View>

          <KartuTips judul="Tips Berpikir Komputasional" isi="Mulailah dari Linear Search untuk memahami tracing langkah demi langkah sebelum masuk ke algoritma pembagian Binary Search." />
        </>
      )}
    </Halaman>
  );
}

const gaya = StyleSheet.create({
  target: { flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: warna.permukaanRendah, borderRadius: radius.kartu, padding: 16 },
  filter: { paddingHorizontal: 18, paddingVertical: 12, borderRadius: radius.pil, backgroundColor: warna.putih, borderWidth: 1, borderColor: warna.permukaanSedang },
  filterAktif: { backgroundColor: warna.primerTerang, borderColor: warna.primerTerang },
  filterTeks: { fontFamily: font.teksSedang, fontSize: 15, color: warna.teks },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingLeft: 74 },
  titik: { width: 4, height: 4, borderRadius: 2, backgroundColor: warna.varian },
  kompleksitas: { backgroundColor: warna.permukaanRendah, borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3 },
});
