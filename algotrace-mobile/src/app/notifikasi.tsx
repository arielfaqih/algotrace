// Notifikasi: daftar lencana yang diperoleh dan kenaikan level, terbaru di atas.
import { useRouter } from 'expo-router';
import { useEffect } from 'react';
import { View } from 'react-native';
import { Kartu, KotakIkon, Tombol } from '@/components/Dasar';
import { HeaderHalaman } from '@/components/Header';
import { Halaman } from '@/components/Keadaan';
import { IkonLencana } from '@/components/Lencana';
import { Teks } from '@/components/Teks';
import { waktuRelatif } from '@/lib/bantu';
import { useAplikasi } from '@/store/aplikasi';
import { font, warna } from '@/theme';

export default function Notifikasi() {
  const router = useRouter();
  const peristiwa = useAplikasi((s) => s.ringkasan.peristiwa);
  const dibacaPada = useAplikasi((s) => s.notifikasiDibacaPada);
  const tandai = useAplikasi((s) => s.tandaiNotifikasiDibaca);

  // Tandai semua sudah dibaca saat halaman ditinggalkan, agar titik "baru" masih terlihat di sini.
  useEffect(() => () => tandai(), [tandai]);

  return (
    <Halaman bawah header={<HeaderHalaman judul="Notifikasi" />}>
      {peristiwa.length === 0 ? (
        <View style={{ alignItems: 'center', gap: 12, paddingVertical: 60 }}>
          <KotakIkon ikon="bell-sleep-outline" latar={warna.permukaanSedang} warnaIkon={warna.primer} ukuran={72} bulat />
          <Teks varian="judul">Belum ada notifikasi</Teks>
          <Teks varian="isi" rata="center">
            Lencana baru dan kenaikan level akan muncul di sini.
          </Teks>
          <Tombol judul="Mulai Latihan" ikonKanan="arrow-right" varian="primerTerang" style={{ alignSelf: 'stretch', marginTop: 8 }} onPress={() => router.replace('/materi')} />
        </View>
      ) : (
        <View style={{ gap: 12 }}>
          {peristiwa.map((p, i) => {
            const baru = !dibacaPada || p.waktu > dibacaPada;
            const lencana = p.jenis === 'lencana';
            return (
              <Kartu
                key={`${p.jenis}-${i}`}
                onPress={() => router.push('/progres')}
                latar={baru ? warna.permukaanRendah : warna.putih}
                style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
                {lencana ? (
                  <IkonLencana kode={(p as { kode: string }).kode} ikon={(p as { ikon: string }).ikon} ukuran={56} ukuranIkon={48} bulat />
                ) : (
                  <KotakIkon ikon="arrow-up-bold-circle-outline" latar={warna.primerWadah} warnaIkon={warna.primer} ukuran={48} bulat />
                )}
                <View style={{ flex: 1, gap: 2 }}>
                  <Teks style={{ fontFamily: font.teksSemi, fontSize: 15.5, color: warna.teks }}>
                    {lencana ? `Lencana baru: ${p.nama}` : `Naik ke Level ${(p as { level: number }).level} (${p.nama})`}
                  </Teks>
                  <Teks varian="kecil">{waktuRelatif(p.waktu)}</Teks>
                </View>
                {baru ? <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: warna.merahSolid }} /> : null}
              </Kartu>
            );
          })}
        </View>
      )}
    </Halaman>
  );
}
