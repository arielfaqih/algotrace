// Tebak Langkah: siswa menebak langkah berikutnya, lalu langsung mendapat umpan balik.
// /tebak/bubble-sort        → 5 soal dari data acak
// /tebak/acak?mode=kilat    → Tantangan Kilat: 3 soal dari algoritma acak
import * as Haptics from 'expo-haptics';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { BarisData } from '@/components/BarisData';
import { BilahProgres, Chip, Kartu, Tombol } from '@/components/Dasar';
import { HeaderHalaman } from '@/components/Header';
import { Ikon } from '@/components/Ikon';
import { GagalMemuat, Halaman } from '@/components/Keadaan';
import { LembarBawah } from '@/components/Modal';
import { KartuOpsi, UmpanBalik, type KeadaanOpsi } from '@/components/Soal';
import { Teks } from '@/components/Teks';
import type { LatihanTebak } from '@/lib/tipe';
import { POIN } from '@/shared/gamifikasi';
import { buatLatihanAcak, DAFTAR_ALGORITMA } from '@/shared/trace';
import { useAlgoritma, useAplikasi } from '@/store/aplikasi';
import { useSesi, type RincianJawaban } from '@/store/sesi';
import { font, radius, warna } from '@/theme';

const getar = (jenis: Haptics.NotificationFeedbackType) => {
  if (Platform.OS !== 'web') void Haptics.notificationAsync(jenis);
};

export default function TebakLangkah() {
  const params = useLocalSearchParams<{ slug: string; mode?: string }>();
  const router = useRouter();
  const kilat = params.mode === 'kilat';

  // Tantangan Kilat memilih algoritma secara acak.
  const [slug] = useState(() => {
    if (params.slug !== 'acak') return params.slug;
    const semua = Object.keys(DAFTAR_ALGORITMA);
    return semua[Math.floor(Math.random() * semua.length)];
  });
  const algoritma = useAlgoritma(slug);
  const catat = useAplikasi((s) => s.catat);
  const setHasil = useSesi((s) => s.setHasil);
  const sisaKuotaAwal = useAplikasi((s) => {
    // Perkiraan poin yang masih bisa didapat hari ini untuk algoritma ini (untuk chip "+XP").
    const hariIni = new Date().toDateString();
    const sudah = s.aktivitas
      .filter((a) => a.jenis === 'tebak_langkah' && a.algoritma === slug && new Date(a.dilakukanPada).toDateString() === hariIni)
      .reduce((t, a) => t + Math.min(POIN.batasHarianTebak, (a.benar ?? 0) * POIN.perJawabanBenar), 0);
    return Math.max(0, POIN.batasHarianTebak - sudah);
  });

  // Soal dibuat sekali saat layar dibuka (data acak), dan bisa diganti sekali lewat tombol "Ganti data latihan".
  const buatLatihan = () => {
    if (!slug || !(slug in DAFTAR_ALGORITMA)) return null;
    return buatLatihanAcak(slug, { jumlah: kilat ? 3 : 5, seed: Math.floor(Math.random() * 2147483647) }) as unknown as LatihanTebak;
  };
  const [latihan, setLatihan] = useState(buatLatihan);
  const [sudahDiganti, setSudahDiganti] = useState(false);

  const [nomor, setNomor] = useState(0);
  const [dipilih, setDipilih] = useState<number | null>(null);
  const [diperiksa, setDiperiksa] = useState(false);
  const [petunjuk, setPetunjuk] = useState(false);
  const [menyimpan, setMenyimpan] = useState(false);
  const [rincian, setRincian] = useState<RincianJawaban[]>([]);
  const [mulai] = useState(() => Date.now()); // waktu mulai, untuk menghitung durasi

  if (!algoritma || !latihan || latihan.soal.length === 0) return <GagalMemuat />;

  const soal = latihan.soal[nomor];
  const total = latihan.soal.length;
  const langkah = latihan.langkah[soal.tampilkanLangkah];
  const benarSejauhIni = rincian.filter((r) => r.benar).length;
  const poinSesi = Math.min(sisaKuotaAwal, benarSejauhIni * POIN.perJawabanBenar);
  const jawabanBenar = dipilih === soal.jawaban;

  const periksa = () => {
    if (dipilih === null) return;
    setDiperiksa(true);
    const benar = dipilih === soal.jawaban;
    setRincian((r) => [
      ...r,
      { judul: soal.kondisi?.hasil !== null && soal.kondisi ? `Cek ${soal.kondisi.ekspresi}` : soal.judul, ringkas: soal.pertanyaan, benar, penjelasan: soal.penjelasan, jawabanBenar: soal.opsi[soal.jawaban].judul },
    ]);
    getar(benar ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Error);
  };

  const lanjut = async () => {
    if (nomor < total - 1) {
      setNomor(nomor + 1);
      setDipilih(null);
      setDiperiksa(false);
      return;
    }
    setMenyimpan(true);
    const benar = rincian.filter((r) => r.benar).length;
    const durasiDetik = Math.round((Date.now() - mulai) / 1000);
    const hasil = await catat({ jenis: 'tebak_langkah', algoritma: algoritma.slug, benar, total, durasiDetik });
    setHasil({
      mode: kilat ? 'kilat' : 'tebak',
      slug: algoritma.slug,
      namaAlgoritma: algoritma.nama,
      benar,
      total,
      durasiDetik,
      poin: hasil.poin,
      rincian,
      lencanaBaru: hasil.lencanaBaru,
      sebelum: hasil.sebelum,
      sesudah: hasil.sesudah,
      algoritmaDikuasai: hasil.algoritmaDikuasai,
    });
    router.replace('/hasil');
  };

  const keadaan = (i: number): KeadaanOpsi => {
    if (!diperiksa) return dipilih === i ? 'dipilih' : 'biasa';
    if (i === soal.jawaban) return dipilih === i ? 'benarDipilih' : 'kunci';
    if (i === dipilih) return 'salahDipilih';
    return 'redup';
  };

  return (
    <Halaman bawah header={<HeaderHalaman judul={kilat ? 'Tantangan Kilat' : 'Tebak Langkah'} />}>
      <View style={{ gap: 10 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
          <Teks style={{ fontFamily: font.teksSedang, fontSize: 16, color: warna.teks, flexShrink: 1 }} numberOfLines={1}>
            Soal {nomor + 1} dari {total}
            <Teks style={{ color: warna.teksSekunder }}> • {algoritma.nama}</Teks>
          </Teks>
          <Chip teks={`+${poinSesi} poin`} ikon="star-circle" nada={poinSesi > 0 ? 'kuning' : 'netral'} besar />
        </View>
        <BilahProgres persen={((nomor + (diperiksa ? 1 : 0)) / total) * 100} tinggi={10} />
      </View>

      <Kartu style={{ gap: 14 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <Chip teks={`Langkah ${langkah.nomor}: ${langkah.fase}`} ikon="code-brackets" style={{ flexShrink: 1 }} />
          {soal.kondisi && soal.kondisi.hasil !== null ? (
            <View style={gaya.chipKondisi}>
              <Teks style={gaya.chipKondisiTeks}>
                {soal.kondisi.ekspresi} ? ({soal.kondisi.nilai})
              </Teks>
            </View>
          ) : latihan.input.target !== undefined ? (
            <Chip teks={`Target ${latihan.input.target}`} ikon="target" nada="kuning" huruf="biasa" />
          ) : null}
        </View>
        <BarisData langkah={langkah} />
        <View style={gaya.info}>
          <Ikon nama="information-outline" ukuran={20} warna={warna.primer} />
          <Teks varian="isiKecil" style={{ flex: 1, color: warna.teks }}>
            {soal.pertanyaan}
          </Teks>
        </View>
      </Kartu>

      <View style={{ gap: 4 }}>
        <Teks varian="judul">{soal.judul}</Teks>
        <Teks varian="isiKecil">Pilih satu jawaban, lalu periksa.</Teks>
      </View>

      <View style={{ gap: 12 }}>
        {soal.opsi.map((o, i) => (
          <KartuOpsi key={`${nomor}-${i}`} judul={o.judul} deskripsi={o.deskripsi} keadaan={keadaan(i)} onPress={diperiksa ? undefined : () => setDipilih(i)} />
        ))}
      </View>

      {diperiksa ? (
        <>
          <UmpanBalik
            benar={jawabanBenar}
            subjudul={jawabanBenar ? `Konsep ${algoritma.nama} terpenuhi` : 'Perlu diulang. Perhatikan logikanya.'}
            poin={POIN.perJawabanBenar}
            penjelasan={soal.penjelasan}
            soal={soal}
          />
          <Tombol judul={nomor < total - 1 ? 'Lanjut Soal Berikutnya' : 'Lihat Hasil'} ikonKanan="arrow-right" memuat={menyimpan} onPress={lanjut} />
        </>
      ) : (
        <View style={{ gap: 10 }}>
          <Tombol judul="Petunjuk" ikonKiri="lightbulb-outline" varian="sekunder" kecil style={{ alignSelf: 'flex-end' }} onPress={() => setPetunjuk(true)} />
          <Tombol judul="Periksa Jawaban" ikonKiri="check-circle-outline" nonaktif={dipilih === null} onPress={periksa} />
          {dipilih === null ? (
            <Teks varian="kecil" rata="center">
              Pilih salah satu jawaban di atas untuk memeriksa.
            </Teks>
          ) : null}
        </View>
      )}

      {nomor === 0 && !diperiksa && !sudahDiganti ? (
        <Tombol
          judul="Ganti data latihan"
          ikonKiri="dice-5-outline"
          varian="teks"
          kecil
          onPress={() => {
            setLatihan(buatLatihan());
            setSudahDiganti(true);
            setDipilih(null);
          }}
        />
      ) : null}

      <LembarBawah terlihat={petunjuk} onTutup={() => setPetunjuk(false)} judul="Petunjuk Konsep" ikon="lightbulb-outline" warnaJudul={warna.padaKuning}>
        <Teks style={{ fontFamily: font.teks, fontSize: 16, lineHeight: 25, color: warna.teks, paddingBottom: 8 }}>{soal.petunjuk}</Teks>
      </LembarBawah>
    </Halaman>
  );
}

const gaya = StyleSheet.create({
  chipKondisi: { backgroundColor: warna.kuningWadah, borderRadius: radius.pil, paddingHorizontal: 12, paddingVertical: 5 },
  chipKondisiTeks: { fontFamily: font.mono, fontSize: 13, color: warna.padaKuningWadah },
  info: { flexDirection: 'row', gap: 10, backgroundColor: warna.permukaanRendah, borderRadius: radius.besar, padding: 14 },
});
