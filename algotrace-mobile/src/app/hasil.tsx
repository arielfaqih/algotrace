// Hasil sesi Tebak Langkah atau Kuis: skor, poin, progres level, dan rincian jawaban.
import { Redirect, useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { ZoomIn } from 'react-native-reanimated';
import { BilahProgres, Chip, Kartu, KotakIkon, Tombol } from '@/components/Dasar';
import { HeaderHalaman } from '@/components/Header';
import { Ikon } from '@/components/Ikon';
import { Halaman } from '@/components/Keadaan';
import { ModalLencana } from '@/components/Modal';
import { Teks } from '@/components/Teks';
import { formatDurasi } from '@/lib/bantu';
import { POIN } from '@/shared/gamifikasi';
import { useSesi } from '@/store/sesi';
import { bayangan, font, radius, warna } from '@/theme';

export default function Hasil() {
  const router = useRouter();
  const hasil = useSesi((s) => s.hasil);
  const [lencanaKe, setLencanaKe] = useState(0);
  const [terbuka, setTerbuka] = useState<number | null>(null);

  if (!hasil) return <Redirect href="/" />;

  const { sesudah, poin } = hasil;
  const level = sesudah.level;
  const akurasi = Math.round((100 * hasil.benar) / hasil.total);
  const naikLevel = sesudah.level.level > hasil.sebelum.level.level;
  // Poin per soal hanya ditampilkan jika memang sama dengan 10 × benar (tidak kena batas harian/pengulangan kuis).
  const poinPerSoalTepat = poin === hasil.benar * POIN.perJawabanBenar || poin === hasil.benar * POIN.perJawabanBenar + POIN.bonusSempurna;
  const judulSesi = hasil.mode === 'kuis' ? 'Kuis Selesai!' : hasil.mode === 'kilat' ? 'Tantangan Selesai!' : 'Latihan Selesai!';
  const pujian =
    akurasi === 100
      ? 'Sempurna! Pemahaman tracing logikamu sangat tajam.'
      : akurasi >= 80
        ? 'Hebat! Pemahaman tracing logikamu makin tajam dan terstruktur.'
        : akurasi >= 50
          ? 'Bagus! Tinjau lagi soal yang salah supaya makin paham.'
          : 'Tidak apa-apa, ini bagian dari belajar. Coba tonton visualisasinya lagi.';
  const ulangi = () => router.replace(hasil.mode === 'kuis' ? `/kuis/${hasil.slug}` : hasil.mode === 'kilat' ? '/tebak/acak?mode=kilat' : `/tebak/${hasil.slug}`);

  return (
    <Halaman bawah header={<HeaderHalaman judul={hasil.mode === 'kuis' ? 'Kuis' : 'Tebak Langkah'} />}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Chip teks={`Topik: ${hasil.namaAlgoritma}`} ikon="console" />
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
          <Ikon nama="clock-outline" ukuran={18} warna={warna.padaKuning} />
          <Teks style={{ fontFamily: font.teksSemi, fontSize: 14, color: warna.teksSekunder }}>{formatDurasi(hasil.durasiDetik)}</Teks>
        </View>
      </View>

      <Kartu style={{ alignItems: 'center', gap: 10, paddingVertical: 24 }}>
        <Animated.View entering={ZoomIn.duration(400)} style={gaya.medaliLuar}>
          <View style={gaya.medali}>
            <Ikon nama={akurasi >= 80 ? 'medal-outline' : 'school-outline'} ukuran={48} warna={warna.putih} />
          </View>
        </Animated.View>
        <Teks varian="judulBesar">{judulSesi}</Teks>
        <Teks varian="isi" rata="center" style={{ maxWidth: 320 }}>
          {pujian}
        </Teks>
        <View style={gaya.skorKotak}>
          <Teks style={gaya.skor}>
            {hasil.benar}
            <Teks style={gaya.skorTotal}> / {hasil.total} Benar</Teks>
          </Teks>
          <Teks varian="isiKecil">Tingkat akurasi: {akurasi}%</Teks>
          <Chip teks={`+${poin} poin diperoleh`} ikon="star-circle" nada="kuning" besar style={{ backgroundColor: warna.kuning }} />
        </View>
        {hasil.algoritmaDikuasai ? <Chip teks={`${hasil.namaAlgoritma} dikuasai!`} ikon="check-decagram" nada="hijau" besar huruf="biasa" /> : null}
      </Kartu>

      <Kartu style={{ gap: 12 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <KotakIkon ikon="lightning-bolt" latar={warna.permukaanTinggi} warnaIkon={warna.primer} ukuran={46} />
          <View style={{ flex: 1 }}>
            <Teks varian="label" warna={warna.teksSekunder}>
              Progres algoritma
            </Teks>
            <Teks varian="subjudul">
              Level {level.level} • {sesudah.poin} XP
            </Teks>
          </View>
          {level.poinLevelBerikutnya !== null ? (
            <Teks style={{ fontFamily: font.mono, fontSize: 14, color: warna.primer }}>
              {sesudah.poin} / {level.poinLevelBerikutnya} XP
            </Teks>
          ) : null}
        </View>
        <BilahProgres persen={level.persen} warnaIsi={warna.kuning} tinggi={10} />
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <Teks varian="isiKecil" style={{ color: warna.hijau }}>
            ↗ +{poin} XP dari sesi ini
          </Teks>
          <Teks varian="isiKecil">{naikLevel ? `Naik ke Level ${level.level}!` : level.poinLevelBerikutnya !== null ? `${level.sisaPoin} XP lagi ke Level ${level.level + 1}` : 'Level maksimal'}</Teks>
        </View>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          {[
            { ikon: 'star-outline', nilai: `+${poin}`, label: 'XP Didapat', warna: warna.primer },
            { ikon: 'bullseye-arrow', nilai: `${akurasi}%`, label: 'Akurasi', warna: warna.hijau },
            { ikon: 'fire', nilai: `${sesudah.streak.jumlah} Hari`, label: 'Streak Aktif', warna: warna.padaKuning },
          ].map((s) => (
            <View key={s.label} style={gaya.statistik}>
              <Ikon nama={s.ikon} ukuran={22} warna={s.warna} />
              <Teks style={gaya.statistikNilai}>{s.nilai}</Teks>
              <Teks varian="kecil" rata="center">
                {s.label}
              </Teks>
            </View>
          ))}
        </View>
      </Kartu>

      <View style={{ gap: 12 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Teks varian="judul">Rincian Jawaban</Teks>
          <Teks varian="isiKecil">{hasil.total} soal</Teks>
        </View>
        {hasil.rincian.map((r, i) => (
          <Kartu key={i} style={{ gap: 12 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <View style={gaya.nomor}>
                <Teks style={{ fontFamily: font.teksSemi, fontSize: 15, color: warna.teks }}>{i + 1}</Teks>
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <Teks style={{ fontFamily: font.teksSedang, fontSize: 15.5, color: warna.teks }} numberOfLines={2}>
                  {r.judul}
                </Teks>
                <Teks varian="monoKecil" numberOfLines={2}>
                  {r.ringkas}
                </Teks>
              </View>
              {r.benar ? (
                <Chip teks={poinPerSoalTepat ? `Benar (+${POIN.perJawabanBenar})` : 'Benar'} ikon="check-circle-outline" nada="hijau" />
              ) : (
                <Chip teks="Salah (+0)" ikon="close-circle-outline" nada="merah" />
              )}
            </View>
            {!r.benar ? (
              <>
                <Pressable onPress={() => setTerbuka(terbuka === i ? null : i)} style={gaya.tinjau} accessibilityRole="button">
                  <Ikon nama="information-outline" ukuran={18} warna={warna.merah} />
                  <Teks style={{ flex: 1, fontFamily: font.teksSedang, fontSize: 14, color: warna.merah }}>Perlu ditinjau kembali</Teks>
                  <Teks style={{ fontFamily: font.teksSedang, fontSize: 14, color: warna.primer }}>{terbuka === i ? 'Tutup' : 'Lihat Solusi ›'}</Teks>
                </Pressable>
                {terbuka === i ? (
                  <View style={{ gap: 4 }}>
                    <Teks style={{ fontFamily: font.teksSemi, fontSize: 14, color: warna.padaHijau }}>Jawaban: {r.jawabanBenar}</Teks>
                    <Teks varian="isiKecil">{r.penjelasan}</Teks>
                  </View>
                ) : null}
              </>
            ) : null}
          </Kartu>
        ))}
      </View>

      <View style={{ gap: 12 }}>
        <Tombol judul="Kembali ke Beranda" ikonKiri="home-outline" varian="primerTerang" onPress={() => router.replace('/')} />
        <Tombol judul={hasil.mode === 'kuis' ? 'Ulangi Kuis' : 'Latihan Lagi'} ikonKiri="refresh" varian="sekunder" onPress={ulangi} />
      </View>

      <ModalLencana
        lencana={hasil.lencanaBaru[lencanaKe] ?? null}
        onNanti={() => setLencanaKe((k) => k + 1)}
        onLihat={() => {
          setLencanaKe(hasil.lencanaBaru.length);
          router.replace('/progres');
        }}
      />
    </Halaman>
  );
}

const gaya = StyleSheet.create({
  medaliLuar: { width: 120, height: 120, borderRadius: 60, backgroundColor: warna.kuningLembut, alignItems: 'center', justifyContent: 'center' },
  medali: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: '#C98A00',
    borderWidth: 4,
    borderColor: warna.kuningWadah,
    alignItems: 'center',
    justifyContent: 'center',
    ...bayangan,
  },
  skorKotak: { alignSelf: 'stretch', alignItems: 'center', gap: 6, backgroundColor: warna.permukaanRendah, borderRadius: radius.kartu, padding: 18, marginTop: 6 },
  skor: { fontFamily: font.judulTebal, fontSize: 40, color: warna.primer },
  skorTotal: { fontFamily: font.judulSemi, fontSize: 22, color: warna.teks },
  statistik: { flex: 1, alignItems: 'center', gap: 2, backgroundColor: warna.permukaanRendah, borderRadius: radius.besar, paddingVertical: 14, paddingHorizontal: 4 },
  statistikNilai: { fontFamily: font.judul, fontSize: 22, color: warna.teks },
  nomor: { width: 40, height: 40, borderRadius: 20, backgroundColor: warna.permukaanRendah, alignItems: 'center', justifyContent: 'center' },
  tinjau: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: warna.permukaanRendah, borderRadius: radius.sedang, padding: 12 },
});
