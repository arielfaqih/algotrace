// Komponen dasar yang dipakai di banyak layar: kartu, chip, tombol, bilah progres.
import { type ReactNode } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { bayangan, font, radius, warna } from '@/theme';
import { Ikon, type NamaIkon } from './Ikon';
import { Teks } from './Teks';

/* ---------- Kartu ---------- */

type KartuProps = {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  latar?: string;
  onPress?: () => void;
  aksesLabel?: string;
};

export function Kartu({ children, style, latar = warna.putih, onPress, aksesLabel }: KartuProps) {
  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={aksesLabel}
        style={({ pressed }) => [gaya.kartu, { backgroundColor: latar }, pressed && gaya.ditekan, style]}>
        {children}
      </Pressable>
    );
  }
  return <View style={[gaya.kartu, { backgroundColor: latar }, style]}>{children}</View>;
}

/* ---------- Chip ---------- */

export type NadaChip = 'primer' | 'primerPekat' | 'netral' | 'kuning' | 'hijau' | 'merah' | 'putih' | 'gelap' | 'transparan';

const NADA_CHIP: Record<NadaChip, { latar: string; teks: string }> = {
  primer: { latar: warna.permukaanSedang, teks: warna.primer },
  primerPekat: { latar: warna.primer, teks: warna.putih },
  netral: { latar: warna.permukaanSedang, teks: warna.teksSekunder },
  kuning: { latar: warna.kuningWadah, teks: warna.padaKuningWadah },
  hijau: { latar: warna.hijauWadah, teks: warna.padaHijau },
  merah: { latar: warna.merahWadah, teks: warna.merah },
  putih: { latar: warna.putih, teks: warna.merah },
  gelap: { latar: warna.hijau, teks: warna.putih },
  transparan: { latar: 'rgba(255,255,255,0.16)', teks: warna.putih },
};

type ChipProps = {
  teks: string;
  ikon?: NamaIkon;
  nada?: NadaChip;
  besar?: boolean;
  huruf?: 'kapital' | 'biasa';
  style?: StyleProp<ViewStyle>;
};

export function Chip({ teks, ikon, nada = 'primer', besar = false, huruf = 'kapital', style }: ChipProps) {
  const n = NADA_CHIP[nada];
  return (
    <View style={[gaya.chip, besar && gaya.chipBesar, { backgroundColor: n.latar }, style]}>
      {ikon ? <Ikon nama={ikon} ukuran={besar ? 16 : 14} warna={n.teks} /> : null}
      <Teks
        style={[
          gaya.chipTeks,
          besar && gaya.chipTeksBesar,
          huruf === 'biasa' && { textTransform: 'none', letterSpacing: 0 },
          { color: n.teks },
        ]}
        numberOfLines={1}>
        {teks}
      </Teks>
    </View>
  );
}

/* ---------- Tombol ---------- */

export type VarianTombol = 'primer' | 'primerTerang' | 'kuning' | 'sekunder' | 'garis' | 'bahaya' | 'teks';

const VARIAN_TOMBOL: Record<VarianTombol, { latar: string; teks: string; garis?: string }> = {
  primer: { latar: warna.primer, teks: warna.putih },
  primerTerang: { latar: warna.primerTerang, teks: warna.putih },
  kuning: { latar: warna.kuning, teks: warna.padaKuning },
  sekunder: { latar: warna.permukaanTinggi, teks: warna.primer },
  garis: { latar: warna.putih, teks: warna.primerTerang, garis: warna.primerWadah },
  bahaya: { latar: warna.merahWadah, teks: warna.merah },
  teks: { latar: 'transparent', teks: warna.teksSekunder },
};

type TombolProps = {
  judul: string;
  onPress?: () => void;
  varian?: VarianTombol;
  ikonKiri?: NamaIkon;
  ikonKanan?: NamaIkon;
  nonaktif?: boolean;
  memuat?: boolean;
  kecil?: boolean;
  style?: StyleProp<ViewStyle>;
  aksesLabel?: string;
};

export function Tombol({
  judul,
  onPress,
  varian = 'primer',
  ikonKiri,
  ikonKanan,
  nonaktif = false,
  memuat = false,
  kecil = false,
  style,
  aksesLabel,
}: TombolProps) {
  const v = nonaktif ? { latar: warna.permukaanTinggi, teks: warna.teksRedup } : VARIAN_TOMBOL[varian];
  const garis = !nonaktif && 'garis' in VARIAN_TOMBOL[varian] ? VARIAN_TOMBOL[varian].garis : undefined;
  return (
    <Pressable
      onPress={onPress}
      disabled={nonaktif || memuat}
      accessibilityRole="button"
      accessibilityLabel={aksesLabel ?? judul}
      accessibilityState={{ disabled: nonaktif || memuat }}
      style={({ pressed }) => [
        gaya.tombol,
        kecil && gaya.tombolKecil,
        { backgroundColor: v.latar },
        garis ? { borderWidth: 1.5, borderColor: garis } : null,
        pressed && !nonaktif && gaya.ditekan,
        style,
      ]}>
      {memuat ? (
        <ActivityIndicator color={v.teks} />
      ) : (
        <>
          {ikonKiri ? <Ikon nama={ikonKiri} ukuran={kecil ? 18 : 22} warna={v.teks} /> : null}
          <Teks style={[gaya.tombolTeks, kecil && gaya.tombolTeksKecil, { color: v.teks }]} numberOfLines={1}>
            {judul}
          </Teks>
          {ikonKanan ? <Ikon nama={ikonKanan} ukuran={kecil ? 18 : 22} warna={v.teks} /> : null}
        </>
      )}
    </Pressable>
  );
}

/* ---------- Tombol ikon bulat ---------- */

type TombolIkonProps = {
  ikon: NamaIkon;
  onPress?: () => void;
  aksesLabel: string;
  latar?: string;
  warnaIkon?: string;
  ukuran?: number;
  titik?: boolean; // tanda merah kecil (mis. notifikasi baru)
};

export function TombolIkon({ ikon, onPress, aksesLabel, latar = 'transparent', warnaIkon = warna.teks, ukuran = 44, titik }: TombolIkonProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={aksesLabel}
      hitSlop={6}
      style={({ pressed }) => [
        { width: ukuran, height: ukuran, borderRadius: ukuran / 2, backgroundColor: latar },
        gaya.tengah,
        pressed && gaya.ditekan,
      ]}>
      <Ikon nama={ikon} ukuran={Math.round(ukuran * 0.55)} warna={warnaIkon} />
      {titik ? <View style={gaya.titikMerah} /> : null}
    </Pressable>
  );
}

/* ---------- Bilah progres ---------- */

export function BilahProgres({ persen, warnaIsi = warna.primer, latar = warna.permukaanTinggi, tinggi = 8 }: { persen: number; warnaIsi?: string; latar?: string; tinggi?: number }) {
  const p = Math.max(0, Math.min(100, persen));
  return (
    <View style={{ height: tinggi, borderRadius: tinggi, backgroundColor: latar, overflow: 'hidden' }}>
      <View style={{ width: `${p}%`, height: '100%', borderRadius: tinggi, backgroundColor: warnaIsi }} />
    </View>
  );
}

/* ---------- Kotak ikon (ubin berwarna berisi ikon) ---------- */

export function KotakIkon({ ikon, latar, warnaIkon, ukuran = 48, bulat = false }: { ikon: NamaIkon | string; latar: string; warnaIkon: string; ukuran?: number; bulat?: boolean }) {
  return (
    <View style={[{ width: ukuran, height: ukuran, borderRadius: bulat ? ukuran / 2 : ukuran * 0.3, backgroundColor: latar }, gaya.tengah]}>
      <Ikon nama={ikon} ukuran={Math.round(ukuran * 0.5)} warna={warnaIkon} />
    </View>
  );
}

/* ---------- Judul bagian ---------- */

export function JudulBagian({ judul, sub, kanan }: { judul: string; sub?: string; kanan?: ReactNode }) {
  return (
    <View style={gaya.judulBagian}>
      <View style={{ flex: 1 }}>
        <Teks varian="judul">{judul}</Teks>
        {sub ? <Teks varian="isiKecil">{sub}</Teks> : null}
      </View>
      {kanan}
    </View>
  );
}

/* ---------- Kartu tips (bohlam) ---------- */

export function KartuTips({ judul, isi }: { judul: string; isi: string }) {
  return (
    <View style={gaya.tips}>
      <KotakIkon ikon="lightbulb-on-outline" latar={warna.kuning} warnaIkon={warna.padaKuning} ukuran={44} bulat />
      <View style={{ flex: 1, gap: 4 }}>
        <Teks style={{ fontFamily: font.teksSemi, fontSize: 16, color: warna.teks }}>{judul}</Teks>
        <Teks varian="isiKecil">{isi}</Teks>
      </View>
    </View>
  );
}

const gaya = StyleSheet.create({
  kartu: { borderRadius: radius.kartu, padding: 18, ...bayangan },
  ditekan: { opacity: 0.85, transform: [{ scale: 0.99 }] },
  tengah: { alignItems: 'center', justifyContent: 'center' },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pil,
  },
  chipBesar: { paddingHorizontal: 14, paddingVertical: 7 },
  chipTeks: { fontFamily: font.teksSemi, fontSize: 11.5, letterSpacing: 0.5, textTransform: 'uppercase' },
  chipTeksBesar: { fontSize: 14 },
  tombol: {
    minHeight: 54,
    borderRadius: radius.besar,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingHorizontal: 18,
  },
  tombolKecil: { minHeight: 42, borderRadius: radius.sedang, paddingHorizontal: 14, gap: 6 },
  tombolTeks: { fontFamily: font.judul, fontSize: 18 },
  tombolTeksKecil: { fontFamily: font.teksSemi, fontSize: 15 },
  titikMerah: {
    position: 'absolute',
    top: 9,
    right: 10,
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: warna.merahSolid,
    borderWidth: 1.5,
    borderColor: warna.putih,
  },
  judulBagian: { flexDirection: 'row', alignItems: 'flex-end', gap: 12, marginBottom: 12 },
  tips: {
    flexDirection: 'row',
    gap: 14,
    padding: 18,
    borderRadius: radius.kartu,
    backgroundColor: warna.permukaanRendah,
  },
});
