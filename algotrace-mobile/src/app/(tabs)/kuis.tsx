// Tab Kuis: ringkasan level, pilih topik, lalu mulai kuis 5 soal.
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { IkonAlgoritma } from '@/components/Algoritma';
import { BilahProgres, Chip, KartuTips, Tombol } from '@/components/Dasar';
import { HeaderTab } from '@/components/Header';
import { Ikon } from '@/components/Ikon';
import { Halaman, MemuatSederhana } from '@/components/Keadaan';
import { Teks } from '@/components/Teks';
import { AMBANG_DIKUASAI } from '@/shared/gamifikasi';
import { useAplikasi } from '@/store/aplikasi';
import { bayangan, font, radius, warna } from '@/theme';

export default function Kuis() {
  const router = useRouter();
  const status = useAplikasi((s) => s.status);
  const konten = useAplikasi((s) => s.konten);
  const ringkasan = useAplikasi((s) => s.ringkasan);
  const rekomendasi = ringkasan.rekomendasi?.slug;
  const [dipilih, setDipilih] = useState<string>(rekomendasi ?? konten.algoritma[0].slug);
  const [kategori, setKategori] = useState<'semua' | 'pencarian' | 'pengurutan'>('semua');
  const progres = new Map(ringkasan.algoritma.map((a) => [a.slug, a]));
  const algoritmaDipilih = konten.algoritma.find((a) => a.slug === dipilih) ?? konten.algoritma[0];
  const { level } = ringkasan;
  const daftar = konten.algoritma.filter((a) => kategori === 'semua' || a.kategori === kategori);
  const labelKategori = { semua: 'Semua Bab', pencarian: 'Pencarian', pengurutan: 'Pengurutan' }[kategori];
  const gantiKategori = () => setKategori((k) => (k === 'semua' ? 'pencarian' : k === 'pencarian' ? 'pengurutan' : 'semua'));

  if (status === 'memuat') {
    return (
      <Halaman header={<HeaderTab sub="Kuis" />}>
        <MemuatSederhana />
      </Halaman>
    );
  }

  return (
    <Halaman header={<HeaderTab sub="Kuis" />}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 12 }}>
        <View style={{ flex: 1, gap: 4 }}>
          <Teks varian="judulBesar">Kuis</Teks>
          <Teks varian="isi">Uji tracing-mu, 5 sampai 10 menit saja.</Teks>
        </View>
        <Chip teks={`${ringkasan.latihanSelesai} sesi`} ikon="check-decagram-outline" nada="hijau" besar huruf="biasa" />
      </View>

      <LinearGradient colors={[warna.primerTerang, warna.primer]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={gaya.level}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
          <Chip teks={`Level ${level.level} • ${ringkasan.poin} XP`} ikon="trophy-outline" nada="transparan" besar huruf="biasa" />
          <Chip teks={`Streak ${ringkasan.streak.jumlah} Hari`} ikon="fire" nada="transparan" besar huruf="biasa" />
        </View>
        {level.poinLevelBerikutnya !== null ? (
          <>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 }}>
              <Teks style={gaya.levelTeks}>Target Level {level.level + 1}</Teks>
              <Teks style={[gaya.levelTeks, { color: warna.kuning, fontFamily: font.teksSemi }]}>
                {ringkasan.poin} / {level.poinLevelBerikutnya} XP
              </Teks>
            </View>
            <BilahProgres persen={level.persen} warnaIsi={warna.kuning} latar="rgba(23,35,81,0.5)" tinggi={12} />
          </>
        ) : (
          <Teks style={gaya.levelTeks}>Level tertinggi tercapai. Luar biasa!</Teks>
        )}
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
          <View style={gaya.levelInfo}>
            <Ikon nama="lightning-bolt-outline" ukuran={18} warna={warna.primerWadah} />
            <Teks style={gaya.levelTeks}>{level.poinLevelBerikutnya !== null ? `${level.sisaPoin} XP lagi ke Level ${level.level + 1}` : 'Maksimal'}</Teks>
          </View>
          <View style={gaya.levelInfo}>
            <Ikon nama="bullseye" ukuran={18} warna={warna.hijauWadah} />
            <Teks style={gaya.levelTeks}>Akurasi {ringkasan.akurasi ?? 0}%</Teks>
          </View>
        </View>
      </LinearGradient>

      <View style={{ gap: 14 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Teks varian="judul">
            Pilih topik <Teks varian="isi">({daftar.length} Topik)</Teks>
          </Teks>
          <Pressable onPress={gantiKategori} accessibilityRole="button" style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }} hitSlop={8}>
            <Ikon nama="tune-variant" ukuran={18} warna={warna.primerTerang} />
            <Teks style={{ fontFamily: font.teksSemi, fontSize: 15, color: warna.primerTerang }}>{labelKategori}</Teks>
          </Pressable>
        </View>
        <View style={gaya.grid}>
          {daftar.map((a) => {
            const p = progres.get(a.slug);
            const aktif = a.slug === dipilih;
            const skor = p?.kuis.percobaan ? p.kuis : null;
            const handal = skor ? skor.skorTerbaik >= AMBANG_DIKUASAI.kuisSkor : false;
            return (
              <Pressable
                key={a.slug}
                onPress={() => setDipilih(a.slug)}
                accessibilityRole="radio"
                accessibilityState={{ checked: aktif }}
                accessibilityLabel={`Kuis ${a.nama}`}
                style={[gaya.topik, aktif && gaya.topikAktif]}>
                <View style={{ padding: 16, gap: 10, flex: 1 }}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    {aktif ? (
                      <View style={[gaya.ikonAktif]}>
                        <Ikon nama={a.ikon} ukuran={26} warna={warna.putih} />
                      </View>
                    ) : (
                      <IkonAlgoritma slug={a.slug} ikon={a.ikon} ukuran={46} />
                    )}
                    {aktif ? <Chip teks="Dipilih" ikon="check" nada="primerPekat" /> : <View style={gaya.radio} />}
                  </View>
                  <Teks style={[gaya.namaTopik, aktif && { color: warna.primer, fontFamily: font.judul }]}>{a.nama}</Teks>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                    <Ikon nama="clock-outline" ukuran={16} warna={aktif ? warna.primer : warna.teksSekunder} />
                    <Teks varian="isiKecil" style={aktif ? { color: warna.primer } : null}>
                      {a.kuis.length} soal • ±{a.kuis.length} mnt
                    </Teks>
                  </View>
                </View>
                <View style={[gaya.kakiTopik, aktif && { backgroundColor: warna.primerWadah }]}>
                  {skor ? (
                    <>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                        <Ikon nama={handal ? 'check-circle' : 'alert-circle-outline'} ukuran={16} warna={handal ? warna.hijau : warna.padaKuning} />
                        <Teks style={gaya.skor}>
                          Skor {skor.benarTerbaik}/{skor.totalTerbaik || a.kuis.length}
                        </Teks>
                      </View>
                      <Teks varian="kecil" style={{ color: handal ? warna.primer : warna.padaKuningWadah }}>
                        {handal ? 'Trace Handal' : 'Perlu review'}
                      </Teks>
                    </>
                  ) : (
                    <>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                        <Ikon nama="clock-outline" ukuran={16} warna={warna.teksSekunder} />
                        <Teks style={gaya.skor}>Belum ada</Teks>
                      </View>
                      <Teks style={{ fontFamily: font.teksSemi, fontSize: 12, color: warna.padaKuningWadah }}>BARU</Teks>
                    </>
                  )}
                </View>
              </Pressable>
            );
          })}
        </View>
      </View>

      <KartuTips judul={`Tips Tracing ${algoritmaDipilih.nama}`} isi={algoritmaDipilih.tipsKuis} />

      <View style={{ gap: 12 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
          <Ikon nama="play-circle-outline" ukuran={20} warna={warna.primer} />
          <Teks varian="isi" style={{ color: warna.teks }}>
            Topik terpilih: <Teks style={{ color: warna.primer, fontFamily: font.teksSemi }}>{algoritmaDipilih.nama}</Teks> • Mode Latihan
          </Teks>
        </View>
        <Tombol judul="Mulai Kuis" ikonKanan="arrow-right" varian="kuning" onPress={() => router.push(`/kuis/${algoritmaDipilih.slug}`)} />
      </View>
    </Halaman>
  );
}

const gaya = StyleSheet.create({
  level: { borderRadius: radius.kartu + 4, padding: 20, gap: 12, ...bayangan },
  levelTeks: { fontFamily: font.teks, fontSize: 15, color: warna.primerWadah },
  levelInfo: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  topik: { width: '48%', flexGrow: 1, backgroundColor: warna.putih, borderRadius: radius.kartu, overflow: 'hidden', ...bayangan },
  topikAktif: { backgroundColor: warna.permukaanRendah, borderTopWidth: 4, borderTopColor: warna.primer },
  ikonAktif: { width: 46, height: 46, borderRadius: 14, backgroundColor: warna.primerTerang, alignItems: 'center', justifyContent: 'center' },
  radio: { width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: warna.varian, backgroundColor: warna.permukaanRendah },
  namaTopik: { fontFamily: font.teksSedang, fontSize: 18, color: warna.teks },
  kakiTopik: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 14, paddingVertical: 12, backgroundColor: warna.permukaanRendah },
  skor: { fontFamily: font.teksSedang, fontSize: 14, color: warna.teks },
});
