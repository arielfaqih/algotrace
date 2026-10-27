// Kuis singkat 5 soal untuk satu algoritma. Umpan balik langsung setelah setiap soal.
// Kunci ada di HP agar bisa offline; server menilai ulang saat aktivitas disinkronkan.
import * as Haptics from 'expo-haptics';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Platform, View } from 'react-native';
import { BilahProgres, Chip, Kartu, Tombol } from '@/components/Dasar';
import { HeaderHalaman } from '@/components/Header';
import { GagalMemuat, Halaman } from '@/components/Keadaan';
import { KartuOpsi, UmpanBalik, type KeadaanOpsi } from '@/components/Soal';
import { Teks } from '@/components/Teks';
import { POIN } from '@/shared/gamifikasi';
import { useAlgoritma, useAplikasi } from '@/store/aplikasi';
import { useSesi, type RincianJawaban } from '@/store/sesi';
import { font, warna } from '@/theme';

export default function KuisAlgoritma() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const router = useRouter();
  const algoritma = useAlgoritma(slug);
  const catat = useAplikasi((s) => s.catat);
  const setHasil = useSesi((s) => s.setHasil);
  const [nomor, setNomor] = useState(0);
  const [dipilih, setDipilih] = useState<number | null>(null);
  const [diperiksa, setDiperiksa] = useState(false);
  const [jawaban, setJawaban] = useState<{ soalId: string; pilihan: number }[]>([]);
  const [rincian, setRincian] = useState<RincianJawaban[]>([]);
  const [menyimpan, setMenyimpan] = useState(false);
  const [mulai] = useState(() => Date.now()); // waktu mulai, untuk menghitung durasi

  if (!algoritma || algoritma.kuis.length === 0) return <GagalMemuat />;

  const soal = algoritma.kuis[nomor];
  const total = algoritma.kuis.length;
  const benar = dipilih === soal.kunci;

  const periksa = () => {
    if (dipilih === null) return;
    setDiperiksa(true);
    setJawaban((j) => [...j, { soalId: soal.id, pilihan: dipilih }]);
    setRincian((r) => [...r, { judul: `Soal ${nomor + 1}`, ringkas: soal.pertanyaan, benar, penjelasan: soal.pembahasan, jawabanBenar: soal.pilihan[soal.kunci] }]);
    if (Platform.OS !== 'web') void Haptics.notificationAsync(benar ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Error);
  };

  const lanjut = async () => {
    if (nomor < total - 1) {
      setNomor(nomor + 1);
      setDipilih(null);
      setDiperiksa(false);
      return;
    }
    setMenyimpan(true);
    const jumlahBenar = rincian.filter((r) => r.benar).length;
    const durasiDetik = Math.round((Date.now() - mulai) / 1000);
    const hasil = await catat({
      jenis: 'kuis',
      algoritma: algoritma.slug,
      benar: jumlahBenar,
      total,
      skor: Math.round((100 * jumlahBenar) / total),
      durasiDetik,
      jawaban,
    });
    setHasil({
      mode: 'kuis',
      slug: algoritma.slug,
      namaAlgoritma: algoritma.nama,
      benar: jumlahBenar,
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
    if (i === soal.kunci) return dipilih === i ? 'benarDipilih' : 'kunci';
    if (i === dipilih) return 'salahDipilih';
    return 'redup';
  };

  return (
    <Halaman bawah header={<HeaderHalaman judul={`Kuis ${algoritma.nama}`} />}>
      <View style={{ gap: 10 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Teks style={{ fontFamily: font.teksSedang, fontSize: 16, color: warna.teks }}>
            Soal {nomor + 1} dari {total}
          </Teks>
          <Chip teks="Mode latihan" ikon="school-outline" huruf="biasa" />
        </View>
        <BilahProgres persen={((nomor + (diperiksa ? 1 : 0)) / total) * 100} tinggi={10} />
      </View>

      <Kartu style={{ gap: 12 }}>
        <Chip teks={`Soal ${nomor + 1}`} ikon="help-circle-outline" nada="kuning" />
        <Teks style={{ fontFamily: font.teksSedang, fontSize: 18, lineHeight: 27, color: warna.teks }}>{soal.pertanyaan}</Teks>
      </Kartu>

      <View style={{ gap: 12 }}>
        {soal.pilihan.map((p, i) => (
          <KartuOpsi key={`${nomor}-${i}`} judul={p} keadaan={keadaan(i)} onPress={diperiksa ? undefined : () => setDipilih(i)} />
        ))}
      </View>

      {diperiksa ? (
        <>
          <UmpanBalik benar={benar} subjudul={benar ? 'Jawabanmu benar' : 'Pelajari pembahasannya'} poin={POIN.perJawabanBenar} penjelasan={soal.pembahasan} />
          <Tombol judul={nomor < total - 1 ? 'Lanjut Soal Berikutnya' : 'Lihat Hasil'} ikonKanan="arrow-right" memuat={menyimpan} onPress={lanjut} />
        </>
      ) : (
        <View style={{ gap: 10 }}>
          <Tombol judul="Periksa Jawaban" ikonKiri="check-circle-outline" nonaktif={dipilih === null} onPress={periksa} />
          {dipilih === null ? (
            <Teks varian="kecil" rata="center">
              Pilih salah satu jawaban di atas untuk memeriksa.
            </Teks>
          ) : null}
        </View>
      )}
    </Halaman>
  );
}
