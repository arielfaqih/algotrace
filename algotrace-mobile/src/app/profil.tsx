// Profil: ubah nama, hubungkan akun (opsional) untuk mencadangkan progres, atur server, hapus data.
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { Chip, Kartu, KotakIkon, Tombol } from '@/components/Dasar';
import { HeaderHalaman } from '@/components/Header';
import { Ikon } from '@/components/Ikon';
import { Halaman } from '@/components/Keadaan';
import { DialogKonfirmasi } from '@/components/Modal';
import { Teks } from '@/components/Teks';
import { waktuRelatif } from '@/lib/bantu';
import { useAplikasi } from '@/store/aplikasi';
import { font, radius, warna } from '@/theme';

function Masukan(props: React.ComponentProps<typeof TextInput>) {
  return <TextInput placeholderTextColor={warna.teksRedup} style={gaya.masukan} {...props} />;
}

function JudulSeksi({ ikon, judul }: { ikon: string; judul: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 2 }}>
      <Ikon nama={ikon} ukuran={20} warna={warna.primer} />
      <Teks varian="subjudul">{judul}</Teks>
    </View>
  );
}

export default function Profil() {
  const router = useRouter();
  const profil = useAplikasi((s) => s.profil);
  const ringkasan = useAplikasi((s) => s.ringkasan);
  const aktivitas = useAplikasi((s) => s.aktivitas);
  const akun = useAplikasi((s) => s.akun);
  const sinkron = useAplikasi((s) => s.sinkron);
  const alamatServer = useAplikasi((s) => s.pengaturan.alamatServer);
  const { simpanNama, masuk, daftar, keluar, sinkronkan, simpanAlamatServer, tesKoneksi, hapusProgres } = useAplikasi.getState();

  const [nama, setNama] = useState(profil?.nama ?? '');
  const [ubahNama, setUbahNama] = useState(false);
  const [mode, setMode] = useState<'masuk' | 'daftar'>('daftar');
  const [email, setEmail] = useState('');
  const [sandi, setSandi] = useState('');
  const [proses, setProses] = useState(false);
  const [pesanAkun, setPesanAkun] = useState<{ teks: string; galat: boolean } | null>(null);
  const [teksServer, setTeksServer] = useState(alamatServer);
  const [pesanServer, setPesanServer] = useState<{ teks: string; galat: boolean } | null>(null);
  const [konfirmasiHapus, setKonfirmasiHapus] = useState(false);

  // Coba sinkronkan setiap kali halaman Profil dibuka.
  useEffect(() => {
    void sinkronkan();
  }, [sinkronkan]);

  const menunggu = aktivitas.filter((a) => !a.tersinkron).length;
  const inisial = (profil?.nama ?? '?').trim().charAt(0).toUpperCase();

  const kirimAkun = async () => {
    setProses(true);
    setPesanAkun(null);
    try {
      if (mode === 'masuk') await masuk(email.trim(), sandi);
      else await daftar(email.trim(), sandi);
      setSandi('');
      setPesanAkun({ teks: 'Akun terhubung. Progresmu kini dicadangkan ke server.', galat: false });
    } catch (err) {
      setPesanAkun({ teks: err instanceof Error ? err.message : String(err), galat: true });
    } finally {
      setProses(false);
    }
  };

  const simpanServer = async () => {
    setPesanServer(null);
    const alamat = await simpanAlamatServer(teksServer);
    setTeksServer(alamat);
    if (!alamat) return setPesanServer({ teks: 'Alamat server dikosongkan. Aplikasi tetap berjalan tanpa server.', galat: false });
    try {
      await tesKoneksi();
      setPesanServer({ teks: 'Terhubung ke server.', galat: false });
    } catch (err) {
      setPesanServer({ teks: err instanceof Error ? err.message : String(err), galat: true });
    }
  };

  return (
    <Halaman bawah header={<HeaderHalaman judul="Profil" tanpaProfil />}>
      <Kartu style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
        <View style={gaya.avatar}>
          <Teks style={{ fontFamily: font.judul, fontSize: 30, color: warna.putih }}>{inisial}</Teks>
        </View>
        <View style={{ flex: 1, gap: 4 }}>
          {ubahNama ? (
            <Masukan value={nama} onChangeText={setNama} autoFocus maxLength={40} accessibilityLabel="Nama panggilan" />
          ) : (
            <Teks varian="judul">{profil?.nama}</Teks>
          )}
          <Teks varian="isiKecil">
            Level {ringkasan.level.level} {ringkasan.level.nama} • {ringkasan.poin} XP
          </Teks>
        </View>
        <Pressable
          accessibilityRole="button"
          hitSlop={8}
          onPress={async () => {
            if (ubahNama && nama.trim().length >= 2) await simpanNama(nama);
            setUbahNama(!ubahNama);
          }}>
          <Teks style={{ fontFamily: font.teksSemi, fontSize: 15, color: warna.primerTerang }}>{ubahNama ? 'Simpan' : 'Ubah'}</Teks>
        </Pressable>
      </Kartu>

      <View style={{ flexDirection: 'row', gap: 10 }}>
        {[
          { label: 'Dikuasai', nilai: `${ringkasan.jumlahDikuasai}/${ringkasan.algoritma.length}` },
          { label: 'Latihan', nilai: String(ringkasan.latihanSelesai) },
          { label: 'Lencana', nilai: `${ringkasan.lencana.filter((l) => l.diperoleh).length}/${ringkasan.lencana.length}` },
        ].map((s) => (
          <Kartu key={s.label} style={{ flex: 1, alignItems: 'center', gap: 2, paddingVertical: 14 }}>
            <Teks style={{ fontFamily: font.judul, fontSize: 22, color: warna.primer }}>{s.nilai}</Teks>
            <Teks varian="kecil">{s.label}</Teks>
          </Kartu>
        ))}
      </View>

      <Kartu style={{ gap: 12 }}>
        <JudulSeksi ikon="cloud-sync-outline" judul="Cadangkan progres" />
        {akun ? (
          <>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <KotakIkon ikon="account-check-outline" latar={warna.hijauWadah} warnaIkon={warna.padaHijau} ukuran={44} bulat />
              <View style={{ flex: 1 }}>
                <Teks style={{ fontFamily: font.teksSemi, fontSize: 15, color: warna.teks }}>{akun.pengguna.email}</Teks>
                <Teks varian="kecil">
                  {sinkron.berjalan
                    ? 'Menyinkronkan...'
                    : akun.terakhirSinkron
                      ? `Terakhir sinkron ${waktuRelatif(akun.terakhirSinkron)}`
                      : 'Belum pernah sinkron'}
                </Teks>
              </View>
            </View>
            <Chip teks={menunggu > 0 ? `${menunggu} aktivitas menunggu dikirim` : 'Semua aktivitas sudah tercadang'} ikon={menunggu > 0 ? 'cloud-upload-outline' : 'cloud-check-outline'} nada={menunggu > 0 ? 'kuning' : 'hijau'} huruf="biasa" />
            {sinkron.pesan ? (
              <Teks varian="isiKecil" warna={warna.merah}>
                {sinkron.pesan}
              </Teks>
            ) : null}
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <Tombol judul="Sinkronkan" ikonKiri="sync" kecil style={{ flex: 1 }} memuat={sinkron.berjalan} onPress={() => void sinkronkan()} />
              <Tombol judul="Keluar" ikonKiri="logout" varian="sekunder" kecil style={{ flex: 1 }} onPress={() => void keluar()} />
            </View>
            <Teks varian="kecil">Keluar tidak menghapus progres di ponsel ini.</Teks>
          </>
        ) : (
          <>
            <Teks varian="isiKecil">Opsional. Hubungkan akun agar progresmu tersimpan di server dan bisa dipulihkan di ponsel lain.</Teks>
            <View style={gaya.pilihMode}>
              {(['daftar', 'masuk'] as const).map((m) => (
                <Pressable key={m} onPress={() => setMode(m)} accessibilityRole="tab" accessibilityState={{ selected: m === mode }} style={[gaya.mode, m === mode && gaya.modeAktif]}>
                  <Teks style={[gaya.modeTeks, m === mode && { color: warna.primer }]}>{m === 'daftar' ? 'Buat akun' : 'Sudah punya akun'}</Teks>
                </Pressable>
              ))}
            </View>
            <Masukan value={email} onChangeText={setEmail} placeholder="Email" keyboardType="email-address" autoCapitalize="none" autoComplete="email" accessibilityLabel="Email" />
            <Masukan value={sandi} onChangeText={setSandi} placeholder={mode === 'daftar' ? 'Kata sandi (minimal 8 karakter)' : 'Kata sandi'} secureTextEntry accessibilityLabel="Kata sandi" />
            {pesanAkun ? (
              <Teks varian="isiKecil" warna={pesanAkun.galat ? warna.merah : warna.hijau}>
                {pesanAkun.teks}
              </Teks>
            ) : null}
            {!alamatServer ? (
              <Teks varian="isiKecil" warna={warna.padaKuningWadah}>
                Isi alamat server di bawah terlebih dahulu.
              </Teks>
            ) : null}
            <Tombol judul={mode === 'daftar' ? 'Buat Akun' : 'Masuk'} ikonKiri="account-arrow-right-outline" memuat={proses} nonaktif={!alamatServer || !email.includes('@') || sandi.length < (mode === 'daftar' ? 8 : 1)} onPress={kirimAkun} />
          </>
        )}
      </Kartu>

      <Kartu style={{ gap: 12 }}>
        <JudulSeksi ikon="server-network" judul="Server" />
        <Teks varian="isiKecil">Alamat backend AlgoTrace, misalnya 192.168.1.10:3000. Dipakai untuk akun dan pembaruan materi. Kosongkan jika tidak memakai server.</Teks>
        <Masukan value={teksServer} onChangeText={setTeksServer} placeholder="192.168.1.10:3000" autoCapitalize="none" autoCorrect={false} keyboardType="url" accessibilityLabel="Alamat server" />
        {pesanServer ? (
          <Teks varian="isiKecil" warna={pesanServer.galat ? warna.merah : warna.hijau}>
            {pesanServer.teks}
          </Teks>
        ) : null}
        <Tombol judul="Simpan & Tes Koneksi" ikonKiri="lan-connect" varian="sekunder" kecil onPress={simpanServer} />
      </Kartu>

      <Kartu style={{ gap: 12 }}>
        <JudulSeksi ikon="database-outline" judul="Data di ponsel" />
        <Teks varian="isiKecil">
          {aktivitas.length} aktivitas tersimpan di ponsel ini sejak {profil ? new Date(profil.dibuatPada).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) : '-'}.
        </Teks>
        <Tombol judul="Hapus Semua Data" ikonKiri="delete-outline" varian="bahaya" kecil onPress={() => setKonfirmasiHapus(true)} />
      </Kartu>

      <Teks varian="kecil" rata="center">
        AlgoTrace 1.0 • Tugas Besar IK300 Mobile Programming
      </Teks>

      <DialogKonfirmasi
        terlihat={konfirmasiHapus}
        judul="Hapus semua data?"
        isi="Nama, poin, lencana, dan riwayat belajar di ponsel ini akan dihapus. Data yang sudah dicadangkan ke server tidak ikut terhapus."
        teksYa="Ya, hapus"
        bahaya
        onBatal={() => setKonfirmasiHapus(false)}
        onYa={async () => {
          setKonfirmasiHapus(false);
          await hapusProgres();
          router.replace('/sambutan');
        }}
      />
    </Halaman>
  );
}

const gaya = StyleSheet.create({
  avatar: { width: 64, height: 64, borderRadius: 32, backgroundColor: warna.primer, alignItems: 'center', justifyContent: 'center' },
  masukan: {
    backgroundColor: warna.permukaanRendah,
    borderRadius: radius.besar,
    borderWidth: 1,
    borderColor: warna.permukaanSedang,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontFamily: font.teks,
    fontSize: 16,
    color: warna.teks,
  },
  pilihMode: { flexDirection: 'row', backgroundColor: warna.permukaanSedang, borderRadius: radius.sedang, padding: 4, gap: 4 },
  mode: { flex: 1, paddingVertical: 9, borderRadius: radius.kecil, alignItems: 'center' },
  modeAktif: { backgroundColor: warna.putih },
  modeTeks: { fontFamily: font.teksSemi, fontSize: 14, color: warna.teksSekunder },
});
