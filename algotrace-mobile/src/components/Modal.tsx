// Lembar bawah (bottom sheet), dialog konfirmasi, dan pop-up Lencana Baru.
import { type ReactNode } from 'react';
import { Image, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, SlideInDown, ZoomIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { LencanaPengguna } from '@/lib/tipe';
import { font, radius, warna } from '@/theme';
import { Chip, Tombol, TombolIkon } from './Dasar';
import { Ikon } from './Ikon';
import { gambarLencana } from './Lencana';
import { Teks } from './Teks';

type LembarProps = {
  terlihat: boolean;
  onTutup: () => void;
  judul: string;
  ikon?: string;
  warnaJudul?: string;
  children: ReactNode;
};

export function LembarBawah({ terlihat, onTutup, judul, ikon, warnaJudul = warna.teks, children }: LembarProps) {
  const inset = useSafeAreaInsets();
  return (
    <Modal visible={terlihat} transparent animationType="none" onRequestClose={onTutup}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Animated.View entering={FadeIn.duration(150)} style={gaya.tirai}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onTutup} accessibilityLabel="Tutup" />
        <Animated.View entering={SlideInDown.duration(250)} style={[gaya.lembar, { paddingBottom: 20 + inset.bottom }]}>
          <View style={gaya.lembarKepala}>
            {ikon ? <Ikon nama={ikon} ukuran={24} warna={warnaJudul} /> : null}
            <Teks style={[gaya.lembarJudul, { color: warnaJudul }]}>{judul}</Teks>
            <TombolIkon ikon="close" aksesLabel="Tutup" onPress={onTutup} ukuran={40} />
          </View>
          <ScrollView style={{ maxHeight: 520 }} keyboardShouldPersistTaps="handled">
            {children}
          </ScrollView>
        </Animated.View>
      </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

type DialogProps = {
  terlihat: boolean;
  judul: string;
  isi: string;
  teksYa: string;
  bahaya?: boolean;
  onYa: () => void;
  onBatal: () => void;
};

export function DialogKonfirmasi({ terlihat, judul, isi, teksYa, bahaya, onYa, onBatal }: DialogProps) {
  return (
    <Modal visible={terlihat} transparent animationType="fade" onRequestClose={onBatal}>
      <View style={[gaya.tirai, gaya.tengah]}>
        <View style={gaya.dialog}>
          <Teks varian="judul">{judul}</Teks>
          <Teks varian="isi">{isi}</Teks>
          <View style={{ gap: 10, marginTop: 8 }}>
            <Tombol judul={teksYa} varian={bahaya ? 'bahaya' : 'primer'} onPress={onYa} />
            <Tombol judul="Batal" varian="teks" onPress={onBatal} />
          </View>
        </View>
      </View>
    </Modal>
  );
}

type LencanaProps = {
  lencana: LencanaPengguna | null;
  onLihat: () => void;
  onNanti: () => void;
};

/** Pop-up "Lencana Baru!" sesuai desain. */
export function ModalLencana({ lencana, onLihat, onNanti }: LencanaProps) {
  const gambar = lencana ? gambarLencana(lencana.kode) : null;
  return (
    <Modal visible={!!lencana} transparent animationType="fade" onRequestClose={onNanti}>
      <View style={[gaya.tirai, gaya.tengah]}>
        {lencana ? (
          <Animated.View entering={ZoomIn.duration(300)} style={gaya.dialogLencana}>
            {gambar ? (
              <Image source={gambar} style={gaya.gambarLencana} resizeMode="contain" />
            ) : (
              <View style={gaya.medaliLuar}>
                <View style={gaya.medali}>
                  <Ikon nama={lencana.ikon} ukuran={46} warna={warna.putih} />
                </View>
                <View style={gaya.bintang}>
                  <Ikon nama="star" ukuran={14} warna={warna.putih} />
                </View>
              </View>
            )}
            <Chip teks="Pencapaian dibuka" ikon="trophy-outline" nada="kuning" besar style={{ alignSelf: 'center' }} />
            <Teks style={gaya.lencanaJudul}>Lencana Baru!</Teks>
            <Teks style={gaya.lencanaNama}>{lencana.nama}</Teks>
            <Teks varian="isi" rata="center">
              {lencana.deskripsi}
            </Teks>
            <View style={{ alignSelf: 'stretch', gap: 6, marginTop: 10 }}>
              <Tombol judul="Lihat Lencana" ikonKanan="arrow-right" varian="primerTerang" onPress={onLihat} />
              <Tombol judul="Nanti Saja" varian="teks" onPress={onNanti} />
            </View>
          </Animated.View>
        ) : null}
      </View>
    </Modal>
  );
}

const gaya = StyleSheet.create({
  tirai: { flex: 1, backgroundColor: 'rgba(22, 27, 42, 0.45)', justifyContent: 'flex-end' },
  tengah: { justifyContent: 'center', alignItems: 'center', padding: 24 },
  lembar: {
    backgroundColor: warna.putih,
    borderTopLeftRadius: radius.kartu + 4,
    borderTopRightRadius: radius.kartu + 4,
    paddingHorizontal: 22,
    paddingTop: 12,
  },
  lembarKepala: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  lembarJudul: { fontFamily: font.judul, fontSize: 20, flex: 1 },
  dialog: { backgroundColor: warna.putih, borderRadius: radius.kartu + 4, padding: 22, gap: 8, width: '100%', maxWidth: 420 },
  dialogLencana: {
    backgroundColor: warna.putih,
    borderRadius: 28,
    paddingHorizontal: 24,
    paddingTop: 28,
    paddingBottom: 18,
    alignItems: 'center',
    gap: 8,
    width: '100%',
    maxWidth: 400,
  },
  gambarLencana: { width: 140, height: 140, marginBottom: 2 },
  medaliLuar: {
    width: 128,
    height: 128,
    borderRadius: 64,
    backgroundColor: warna.kuningLembut,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  medali: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: warna.kuning,
    borderWidth: 4,
    borderColor: warna.putih,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bintang: {
    position: 'absolute',
    left: 12,
    bottom: 18,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: warna.kuning,
    borderWidth: 2,
    borderColor: warna.putih,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lencanaJudul: { fontFamily: font.judul, fontSize: 28, color: warna.teks, marginTop: 6 },
  lencanaNama: { fontFamily: font.teksSemi, fontSize: 20, color: warna.primerTerang },
});
