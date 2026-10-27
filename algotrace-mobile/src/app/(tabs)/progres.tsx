// Progres belajar: level, akurasi, streak, rekomendasi, progres per algoritma, dan lencana.
// Tampilan berbeda saat belum ada aktivitas sama sekali (keadaan kosong).
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { Image, StyleSheet, View } from 'react-native';
import { IkonAlgoritma } from '@/components/Algoritma';
import { BilahProgres, Chip, Kartu, KartuTips, KotakIkon, Tombol } from '@/components/Dasar';
import { HeaderTab } from '@/components/Header';
import { Ikon } from '@/components/Ikon';
import { Halaman, MemuatSederhana } from '@/components/Keadaan';
import { IkonLencana } from '@/components/Lencana';
import { Teks } from '@/components/Teks';
import type { LencanaPengguna, ProgresAlgoritma } from '@/lib/tipe';
import { JUMLAH_TAHAP } from '@/shared/gamifikasi';
import { tipsHariIni } from '@/shared/konten';
import { useAplikasi } from '@/store/aplikasi';
import { bayangan, font, radius, warna, warnaAlgoritma } from '@/theme';

// Ilustrasi keadaan kosong dari tim UI/UX (PNG @1x/@2x/@3x).
const ILUSTRASI_KOSONG = require('@/assets/images/ilustrasi/kartu-kosong.png');

function KartuLencana({ l }: { l: LencanaPengguna }) {
  return (
    <View style={[gaya.lencana, !l.diperoleh && { opacity: 0.75 }]}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <IkonLencana kode={l.kode} ikon={l.ikon} diperoleh={l.diperoleh} ukuran={64} ukuranIkon={52} />
        {l.diperoleh ? <Chip teks="Terbuka" ikon="check" nada="hijau" huruf="biasa" /> : <Chip teks="Terkunci" ikon="lock-outline" nada="netral" huruf="biasa" />}
      </View>
      <Teks style={[gaya.lencanaNama, !l.diperoleh && { color: warna.teksSekunder }]}>{l.nama}</Teks>
      <Teks varian="kecil">{l.deskripsi}</Teks>
    </View>
  );
}

function KartuProgres({ p, ikon }: { p: ProgresAlgoritma; ikon: string }) {
  const router = useRouter();
  const w = warnaAlgoritma[p.slug];
  const chip =
    p.status === 'dikuasai' ? (
      <Chip teks="Dikuasai" ikon="check-circle" nada="hijau" huruf="biasa" />
    ) : p.status === 'belajar' ? (
      <Chip teks="Sedang belajar" ikon="timer-sand" nada="kuning" huruf="biasa" />
    ) : (
      <Chip teks="Belum dimulai" ikon="circle-outline" nada="netral" huruf="biasa" />
    );
  const skor = p.kuis.percobaan > 0 ? `${p.kuis.benarTerbaik}/${p.kuis.totalTerbaik}` : 'Belum ada';
  return (
    <Kartu onPress={() => router.push(`/materi/${p.slug}`)} aksesLabel={p.nama} style={{ gap: 14 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
        <IkonAlgoritma slug={p.slug} ikon={ikon} ukuran={52} redup={p.status === 'belum'} />
        <View style={{ flex: 1 }}>
          <Teks varian="subjudul">{p.nama}</Teks>
          <Teks varian="isiKecil">{p.kategori === 'pencarian' ? 'Pencarian' : 'Pengurutan'}</Teks>
        </View>
        {chip}
      </View>
      <BilahProgres persen={p.persen} warnaIsi={p.status === 'dikuasai' ? warna.padaHijau : (w?.bilah ?? warna.primerTerang)} tinggi={9} />
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        {p.status === 'dikuasai' ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <Ikon nama="check-decagram-outline" ukuran={18} warna={warna.padaHijau} />
            <Teks style={{ fontFamily: font.teksSedang, fontSize: 15, color: warna.padaHijau }}>100% Tuntas</Teks>
          </View>
        ) : (
          <Teks varian="isiKecil">{p.status === 'belum' ? 'Belum ada aktivitas tracing' : `Progres: ${p.tahapSelesai} dari ${JUMLAH_TAHAP} tahap`}</Teks>
        )}
        <Teks varian="isiKecil" style={{ color: warna.teks }}>
          Skor kuis: {skor}
        </Teks>
      </View>
    </Kartu>
  );
}

export default function Progres() {
  const router = useRouter();
  const status = useAplikasi((s) => s.status);
  const ringkasan = useAplikasi((s) => s.ringkasan);
  const konten = useAplikasi((s) => s.konten);
  const ikon = new Map(konten.algoritma.map((a) => [a.slug, a.ikon]));
  const kosong = ringkasan.algoritma.every((a) => a.status === 'belum');
  const terbuka = ringkasan.lencana.filter((l) => l.diperoleh).length;
  const rek = ringkasan.rekomendasi;
  const jalurRek = rek ? { materi: `/materi/${rek.slug}`, visualisasi: `/visualisasi/${rek.slug}`, tebak: `/tebak/${rek.slug}`, kuis: `/kuis/${rek.slug}` }[rek.langkah as 'materi'] : '/';

  const judul = (
    <View style={{ gap: 6 }}>
      <Chip teks="Laporan kemampuan" ikon="chart-box-outline" />
      <Teks varian="judulBesar">Progres Belajar</Teks>
      <Teks varian="isi">Pantau pemahaman tracing logika algoritma dan lencana keahlianmu{kosong ? ' di sini' : ''}.</Teks>
    </View>
  );

  const lencana = (
    <View style={{ gap: 12 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <View style={{ flex: 1 }}>
          <Teks varian="judul">Lencana Pencapaian</Teks>
          <Teks varian="isiKecil">Koleksi bukti penguasaan tracing-mu</Teks>
        </View>
        <Teks style={{ fontFamily: font.teksSemi, fontSize: 14, color: warna.primer }}>
          {terbuka} / {ringkasan.lencana.length} Terbuka
        </Teks>
      </View>
      <View style={gaya.gridLencana}>
        {ringkasan.lencana.map((l) => (
          <KartuLencana key={l.kode} l={l} />
        ))}
      </View>
    </View>
  );

  if (status === 'memuat') {
    return (
      <Halaman header={<HeaderTab sub="Progres AlgoTrace" />}>
        <MemuatSederhana />
      </Halaman>
    );
  }

  if (kosong) {
    return (
      <Halaman header={<HeaderTab sub="Progres AlgoTrace" />}>
        {judul}
        <View style={{ flexDirection: 'row', gap: 12 }}>
          <Kartu style={gaya.statKosong}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Teks varian="isiKecil" style={{ color: warna.teks }}>
                Latihan Selesai
              </Teks>
              <Ikon nama="tune-variant" ukuran={20} warna={warna.teksRedup} />
            </View>
            <Teks style={gaya.angkaBesar}>
              0 <Teks varian="isiKecil">sesi</Teks>
            </Teks>
            <BilahProgres persen={0} />
          </Kartu>
          <Kartu style={gaya.statKosong}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Teks varian="isiKecil" style={{ color: warna.teks }}>
                Akurasi Trace
              </Teks>
              <Ikon nama="lightning-bolt-outline" ukuran={20} warna={warna.kuning} />
            </View>
            <Teks style={gaya.angkaBesar}>
              0% <Teks varian="isiKecil">rata-rata</Teks>
            </Teks>
            <BilahProgres persen={0} />
          </Kartu>
        </View>

        <Kartu style={{ alignItems: 'center', gap: 10, paddingVertical: 28 }}>
          <Image source={ILUSTRASI_KOSONG} style={gaya.ilustrasi} resizeMode="contain" />
          <Teks varian="judul" rata="center">
            Belum ada progres
          </Teks>
          <Teks varian="isi" rata="center" style={{ maxWidth: 320 }}>
            Selesaikan satu latihan <Teks style={{ color: warna.teks }}>Tebak Langkah</Teks> atau kuis, lalu perkembangan analisismu akan muncul di sini.
          </Teks>
          <Tombol judul="Mulai Belajar" ikonKanan="arrow-right" varian="primerTerang" style={{ alignSelf: 'stretch', marginTop: 8 }} onPress={() => router.push(jalurRek)} />
        </Kartu>

        {lencana}
        <Kartu style={{ flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: warna.permukaanRendah }}>
          <Ikon nama="lightbulb-on-outline" ukuran={26} warna={warna.padaKuning} />
          <Teks varian="isiKecil" style={{ flex: 1, color: warna.teks }}>
            Selesaikan latihan Tebak Langkah pertamamu untuk membuka lencana pertama!
          </Teks>
        </Kartu>

        {rek ? (
          <Kartu onPress={() => router.push(jalurRek)} style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
            <KotakIkon ikon="school-outline" latar={warna.permukaanTinggi} warnaIkon={warna.primer} ukuran={56} />
            <View style={{ flex: 1 }}>
              <Teks varian="subjudul">Rekomendasi Awal</Teks>
              <Teks varian="isiKecil">
                {rek.nama}: {rek.teks}
              </Teks>
            </View>
            <View style={gaya.panah}>
              <Ikon nama="chevron-right" ukuran={24} warna={warna.primer} />
            </View>
          </Kartu>
        ) : null}
      </Halaman>
    );
  }

  const { level } = ringkasan;
  return (
    <Halaman header={<HeaderTab sub="Progres AlgoTrace" />}>
      {judul}

      <LinearGradient colors={[warna.primerTerang, warna.primer]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={gaya.level}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <KotakIkon ikon="medal-outline" latar={warna.kuning} warnaIkon={warna.padaKuning} ukuran={52} />
          <View style={{ flex: 1 }}>
            <Teks style={{ fontFamily: font.judul, fontSize: 24, color: warna.putih }}>Level {level.level}</Teks>
            <Teks style={gaya.levelTeks}>
              {ringkasan.poin} XP Terkumpul • {level.nama}
            </Teks>
          </View>
          <Chip teks={`${ringkasan.jumlahDikuasai} / ${ringkasan.algoritma.length} Selesai`} ikon="check-decagram-outline" nada="transparan" huruf="biasa" />
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 }}>
          <Teks style={gaya.levelTeks}>Kemajuan Level</Teks>
          <Teks style={[gaya.levelTeks, { color: warna.kuning, fontFamily: font.teksSemi }]}>
            {level.poinLevelBerikutnya !== null ? `${ringkasan.poin} / ${level.poinLevelBerikutnya} XP` : 'Maksimal'}
          </Teks>
        </View>
        <BilahProgres persen={level.persen} warnaIsi={warna.kuning} latar="rgba(255,255,255,0.25)" tinggi={10} />
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <Teks style={gaya.levelTeks}>⚡ {level.poinLevelBerikutnya !== null ? `${level.sisaPoin} XP lagi ke Level ${level.level + 1}` : 'Level tertinggi'}</Teks>
          <Teks style={gaya.levelTeks}>
            Minggu ini: {ringkasan.targetMingguan.selesai}/{ringkasan.targetMingguan.target}
          </Teks>
        </View>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <View style={gaya.ubin}>
            <Ikon nama="bullseye" ukuran={26} warna={warna.primerWadah} />
            <View>
              <Teks style={gaya.levelTeks}>Total Akurasi</Teks>
              <Teks style={gaya.ubinAngka}>{ringkasan.akurasi ?? 0}%</Teks>
            </View>
          </View>
          <View style={gaya.ubin}>
            <Ikon nama="fire" ukuran={26} warna={warna.kuning} />
            <View>
              <Teks style={gaya.levelTeks}>Streak Latihan</Teks>
              <Teks style={gaya.ubinAngka}>
                {ringkasan.streak.jumlah} <Teks style={gaya.levelTeks}>Hari</Teks>
              </Teks>
            </View>
          </View>
        </View>
      </LinearGradient>

      {rek ? (
        <Kartu style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <KotakIkon ikon="swap-horizontal" latar={warna.kuningWadah} warnaIkon={warna.padaKuning} ukuran={52} />
          <View style={{ flex: 1 }}>
            <Teks style={{ fontFamily: font.teksSemi, fontSize: 12, letterSpacing: 0.6, color: warna.padaKuningWadah }}>● REKOMENDASI LANJUT</Teks>
            <Teks varian="subjudul" numberOfLines={1}>
              {rek.nama}
            </Teks>
            <Teks varian="isiKecil" numberOfLines={1}>
              {rek.teks}
            </Teks>
          </View>
          <Tombol judul="Lanjut" ikonKanan="arrow-right" kecil onPress={() => router.push(jalurRek)} />
        </Kartu>
      ) : null}

      <View style={{ gap: 12 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' }}>
          <View style={{ flex: 1 }}>
            <Teks varian="judul">Progres Algoritma</Teks>
            <Teks varian="isiKecil">Pencapaian simulasi alur eksekusi baris kode</Teks>
          </View>
          <Chip teks={`${ringkasan.algoritma.length} Modul`} nada="netral" huruf="biasa" />
        </View>
        {ringkasan.algoritma.map((p) => (
          <KartuProgres key={p.slug} p={p} ikon={ikon.get(p.slug) ?? 'code-tags'} />
        ))}
      </View>

      {lencana}

      <KartuTips judul="Tips Belajar Hari Ini" isi={tipsHariIni()} />
    </Halaman>
  );
}

const gaya = StyleSheet.create({
  statKosong: { flex: 1, gap: 12 },
  angkaBesar: { fontFamily: font.judul, fontSize: 36, color: warna.teks },
  ilustrasi: { width: 288, maxWidth: '100%', height: undefined, aspectRatio: 320 / 200, marginBottom: 2 },
  panah: { width: 48, height: 48, borderRadius: 24, backgroundColor: warna.permukaanSedang, alignItems: 'center', justifyContent: 'center' },
  gridLencana: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  lencana: { width: '47%', flexGrow: 1, backgroundColor: warna.putih, borderRadius: radius.kartu, padding: 16, gap: 8, ...bayangan },
  lencanaNama: { fontFamily: font.judul, fontSize: 18, color: warna.teks },
  level: { borderRadius: radius.kartu + 4, padding: 20, gap: 12, ...bayangan },
  levelTeks: { fontFamily: font.teks, fontSize: 14, color: warna.primerWadah },
  ubin: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: 'rgba(255,255,255,0.12)', borderRadius: radius.besar, padding: 14 },
  ubinAngka: { fontFamily: font.judul, fontSize: 30, color: warna.putih },
});
