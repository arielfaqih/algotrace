// Komponen untuk soal: kartu pilihan jawaban dan kartu umpan balik setelah diperiksa.
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import type { SoalTebak } from '@/lib/tipe';
import { font, radius, warna } from '@/theme';
import { Chip } from './Dasar';
import { Ikon } from './Ikon';
import { Teks } from './Teks';

export type KeadaanOpsi = 'biasa' | 'dipilih' | 'benarDipilih' | 'kunci' | 'salahDipilih' | 'redup';

type OpsiProps = {
  judul: string;
  deskripsi?: string | null;
  keadaan: KeadaanOpsi;
  onPress?: () => void;
};

export function KartuOpsi({ judul, deskripsi, keadaan, onPress }: OpsiProps) {
  const latar = {
    biasa: warna.putih,
    dipilih: warna.putih,
    benarDipilih: warna.hijauLembut,
    kunci: warna.hijauWadah,
    salahDipilih: warna.merahWadah,
    redup: warna.putih,
  }[keadaan];
  const warnaJudul = {
    biasa: warna.teks,
    dipilih: warna.primer,
    benarDipilih: warna.padaHijau,
    kunci: warna.padaHijau,
    salahDipilih: warna.merah,
    redup: warna.teksRedup,
  }[keadaan];
  const chip = {
    benarDipilih: { teks: 'Pilihan kamu • Benar', nada: 'gelap' as const, ikon: 'check-decagram-outline' },
    kunci: { teks: 'Kunci jawaban', nada: 'gelap' as const, ikon: 'check-decagram-outline' },
    salahDipilih: { teks: 'Pilihan kamu • Salah', nada: 'merah' as const, ikon: 'close-circle-outline' },
  }[keadaan as 'benarDipilih' | 'kunci' | 'salahDipilih'];

  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole="radio"
      accessibilityState={{ checked: keadaan === 'dipilih' }}
      accessibilityLabel={judul}
      style={({ pressed }) => [
        gaya.opsi,
        { backgroundColor: latar },
        keadaan === 'dipilih' && gaya.opsiDipilih,
        pressed && onPress ? { opacity: 0.9 } : null,
      ]}>
      <View style={gaya.radioKolom}>
        {keadaan === 'benarDipilih' || keadaan === 'kunci' ? (
          <View style={[gaya.lingkaran, { backgroundColor: warna.hijau }]}>
            <Ikon nama="check" ukuran={20} warna={warna.putih} />
          </View>
        ) : keadaan === 'salahDipilih' ? (
          <View style={[gaya.lingkaran, { backgroundColor: warna.merahSolid }]}>
            <Ikon nama="close" ukuran={20} warna={warna.putih} />
          </View>
        ) : (
          <View style={[gaya.radio, keadaan === 'dipilih' && gaya.radioDipilih]}>{keadaan === 'dipilih' ? <View style={gaya.radioIsi} /> : null}</View>
        )}
      </View>
      <View style={{ flex: 1, gap: 4 }}>
        <View style={gaya.barisJudul}>
          <Teks style={[gaya.judul, { color: warnaJudul }, keadaan === 'redup' && { fontFamily: font.teksSedang, fontSize: 16 }]}>{judul}</Teks>
          {chip ? <Chip teks={chip.teks} nada={chip.nada} ikon={chip.ikon as never} style={{ marginLeft: 'auto' }} /> : null}
        </View>
        {deskripsi ? (
          <Teks varian="isiKecil" style={{ color: keadaan === 'salahDipilih' ? warna.merahTua : keadaan === 'redup' ? warna.teksRedup : warna.teksSekunder }}>
            {deskripsi}
          </Teks>
        ) : null}
      </View>
    </Pressable>
  );
}

type UmpanBalikProps = {
  benar: boolean;
  subjudul: string;
  poin: number;
  penjelasan: string;
  soal?: Pick<SoalTebak, 'kondisi' | 'tabel'>;
};

/** Kartu "Tepat Sekali!" atau "Belum tepat" beserta penjelasan dan logika penelusuran. */
export function UmpanBalik({ benar, subjudul, poin, penjelasan, soal }: UmpanBalikProps) {
  const kondisi = soal?.kondisi ?? null;
  const tabel = soal?.tabel ?? null;
  return (
    <Animated.View entering={FadeInDown.duration(250)} style={[gaya.umpan, { backgroundColor: benar ? warna.permukaanRendah : warna.merahWadah }]}>
      <View style={gaya.umpanKepala}>
        <View style={[gaya.lingkaranBesar, { backgroundColor: benar ? warna.padaHijau : warna.merahSolid }]}>
          <Ikon nama={benar ? 'party-popper' : 'close'} ukuran={26} warna={warna.putih} />
        </View>
        <View style={{ flex: 1 }}>
          <Teks style={[gaya.umpanJudul, { color: benar ? warna.padaHijau : warna.merah }]}>{benar ? 'Tepat Sekali!' : 'Belum tepat'}</Teks>
          <Teks varian="isiKecil" style={{ color: benar ? warna.teksSekunder : warna.merahTua }}>
            {subjudul}
          </Teks>
        </View>
        {benar ? <Chip teks={`+${poin} XP`} ikon="lightning-bolt" nada="hijau" /> : <Chip teks="+0 XP" ikon="restore" nada="putih" />}
      </View>

      <Teks style={[gaya.penjelasan, { color: benar ? warna.teks : warna.merahTua }]}>{penjelasan}</Teks>

      {benar && tabel ? (
        <View style={gaya.tabel}>
          {tabel.map((sel, i) => (
            <View key={sel.label} style={[gaya.sel, i > 0 && gaya.selGaris]}>
              <Teks varian="isiKecil" rata="center" numberOfLines={1}>
                {sel.label}
              </Teks>
              <Teks style={gaya.selNilai}>{String(sel.nilai)}</Teks>
            </View>
          ))}
        </View>
      ) : null}

      {!benar && (kondisi || tabel) ? (
        <View style={gaya.logika}>
          <Teks style={gaya.logikaJudul}>LOGIKA PENELUSURAN (TRACE LOGIC)</Teks>
          {kondisi ? (
            <>
              <View style={gaya.logikaBaris}>
                <Teks style={gaya.logikaKode}>
                  {kondisi.ekspresi} → {kondisi.nilai}
                </Teks>
                {kondisi.hasil !== null ? (
                  <View style={[gaya.logikaHasil, { backgroundColor: kondisi.hasil ? warna.kuningWadah : warna.permukaanTinggi }]}>
                    <Teks style={[gaya.logikaHasilTeks, { color: kondisi.hasil ? warna.padaKuningWadah : warna.teksSekunder }]}>
                      {kondisi.hasil ? 'TRUE' : 'FALSE'}
                    </Teks>
                  </View>
                ) : null}
              </View>
              {kondisi.syarat && kondisi.hasil !== null ? (
                <View style={gaya.syarat}>
                  <Ikon nama={kondisi.hasil ? 'check-circle-outline' : 'close-circle-outline'} ukuran={16} warna={kondisi.hasil ? warna.hijau : warna.merah} />
                  <Teks style={[gaya.syaratTeks, { color: kondisi.hasil ? warna.padaHijau : warna.merah }]}>
                    {kondisi.syarat} {kondisi.hasil ? 'TERPENUHI' : 'TIDAK TERPENUHI'}
                  </Teks>
                </View>
              ) : null}
            </>
          ) : null}
          {tabel ? (
            <View style={[gaya.tabel, { marginTop: kondisi ? 10 : 0, backgroundColor: warna.permukaanRendah }]}>
              {tabel.map((sel, i) => (
                <View key={sel.label} style={[gaya.sel, i > 0 && gaya.selGaris]}>
                  <Teks varian="isiKecil" rata="center" numberOfLines={1}>
                    {sel.label}
                  </Teks>
                  <Teks style={gaya.selNilai}>{String(sel.nilai)}</Teks>
                </View>
              ))}
            </View>
          ) : null}
        </View>
      ) : null}
    </Animated.View>
  );
}

const gaya = StyleSheet.create({
  opsi: {
    flexDirection: 'row',
    gap: 14,
    padding: 16,
    borderRadius: radius.kartu,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  opsiDipilih: { borderColor: warna.primerTerang, backgroundColor: warna.permukaanRendah },
  radioKolom: { paddingTop: 2 },
  radio: { width: 30, height: 30, borderRadius: 15, backgroundColor: warna.permukaanTinggi, alignItems: 'center', justifyContent: 'center' },
  radioDipilih: { backgroundColor: warna.primerWadah, borderWidth: 2, borderColor: warna.primerTerang },
  radioIsi: { width: 14, height: 14, borderRadius: 7, backgroundColor: warna.primer },
  lingkaran: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  barisJudul: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 8 },
  judul: { fontFamily: font.judul, fontSize: 18, lineHeight: 23, flexShrink: 1 },
  umpan: { borderRadius: radius.kartu, padding: 18, gap: 12 },
  umpanKepala: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  lingkaranBesar: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  umpanJudul: { fontFamily: font.judul, fontSize: 22, lineHeight: 27 },
  penjelasan: { fontFamily: font.teks, fontSize: 15.5, lineHeight: 23 },
  tabel: { flexDirection: 'row', backgroundColor: warna.putih, borderRadius: radius.besar, paddingVertical: 12 },
  sel: { flex: 1, alignItems: 'center', gap: 2, paddingHorizontal: 4 },
  selGaris: { borderLeftWidth: 1, borderLeftColor: warna.garis },
  selNilai: { fontFamily: font.judul, fontSize: 20, color: warna.primer },
  logika: { backgroundColor: warna.putih, borderRadius: radius.besar, padding: 14, gap: 8 },
  logikaJudul: { fontFamily: font.teksSemi, fontSize: 11.5, letterSpacing: 0.6, color: warna.teksSekunder },
  logikaBaris: { flexDirection: 'row', alignItems: 'center', backgroundColor: warna.permukaanRendah, borderRadius: radius.sedang, padding: 10, gap: 8 },
  logikaKode: { fontFamily: font.mono, fontSize: 13.5, color: warna.teks, flex: 1 },
  logikaHasil: { borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3 },
  logikaHasilTeks: { fontFamily: font.monoTebal, fontSize: 12 },
  syarat: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  syaratTeks: { fontFamily: font.mono, fontSize: 12, flex: 1 },
});
