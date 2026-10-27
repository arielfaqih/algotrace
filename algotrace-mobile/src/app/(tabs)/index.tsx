// Beranda: sapaan, sesi yang sedang berjalan, peta algoritma, tantangan kilat, dan tips hari ini.
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { ChipStatus, IkonAlgoritma } from '@/components/Algoritma';
import { BilahProgres, Chip, Kartu, KotakIkon, Tombol } from '@/components/Dasar';
import { HeaderTab } from '@/components/Header';
import { Ikon } from '@/components/Ikon';
import { Halaman, MemuatSederhana } from '@/components/Keadaan';
import { Teks } from '@/components/Teks';
import type { Trace } from '@/lib/tipe';
import { tipsHariIni } from '@/shared/konten';
import { buatTrace } from '@/shared/trace';
import { useAplikasi } from '@/store/aplikasi';
import { bayangan, font, radius, warna } from '@/theme';

/** Kartu biru "Sedang Berjalan": lanjutkan visualisasi terakhir, atau mulai dari rekomendasi. */
function KartuLanjut() {
  const router = useRouter();
  const sesi = useAplikasi((s) => s.sesiTerakhir);
  const konten = useAplikasi((s) => s.konten);
  const rekomendasi = useAplikasi((s) => s.ringkasan.rekomendasi);

  const lanjut = useMemo(() => {
    if (!sesi || sesi.indeks >= sesi.jumlahLangkah - 1) return null;
    const algoritma = konten.algoritma.find((a) => a.slug === sesi.slug);
    if (!algoritma) return null;
    try {
      const trace = buatTrace(sesi.slug, { data: sesi.data, target: sesi.target }) as unknown as Trace;
      return { algoritma, langkah: trace.langkah[Math.min(sesi.indeks, trace.langkah.length - 1)], jumlah: trace.langkah.length };
    } catch {
      return null;
    }
  }, [sesi, konten]);

  if (lanjut && sesi) {
    const { algoritma, langkah, jumlah } = lanjut;
    const persen = Math.round(((sesi.indeks + 1) / jumlah) * 100);
    const sorotan = new Set([...langkah.sorot.aktif, ...langkah.sorot.tukar]);
    return (
      <LinearGradient colors={[warna.primerTerang, '#374486']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={gaya.hero}>
        <View style={gaya.heroAtas}>
          <Chip teks="Sedang berjalan" ikon="play-circle-outline" nada="transparan" />
          <Chip teks={`Modul ${algoritma.urutan}`} nada="transparan" huruf="biasa" />
        </View>
        <Teks style={gaya.heroJudul}>{algoritma.nama}</Teks>
        <Teks style={gaya.heroSub}>
          {langkah.judul} ({langkah.fase}, langkah {sesi.indeks + 1})
        </Teks>
        <View style={gaya.heroPanel}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
            <Teks style={gaya.heroArray} numberOfLines={1}>
              Array: [
              {langkah.data.map((x, i) => (
                <Teks key={i} style={sorotan.has(i) ? { color: warna.kuning, fontFamily: font.monoTebal } : null}>
                  {x}
                  {i < langkah.data.length - 1 ? ', ' : ''}
                </Teks>
              ))}
              ]
            </Teks>
            {langkah.kondisi ? (
              <Teks style={[gaya.heroArray, { color: warna.kuning, fontFamily: font.monoTebal }]}>⇄ {langkah.kondisi.teks}</Teks>
            ) : null}
          </View>
          <BilahProgres persen={persen} warnaIsi={warna.kuning} latar="rgba(255,255,255,0.25)" tinggi={10} />
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Teks style={gaya.heroKecil}>Progres: {persen}% selesai</Teks>
            <Teks style={gaya.heroKecil}>
              {sesi.indeks + 1} / {jumlah} langkah
            </Teks>
          </View>
        </View>
        <Tombol judul="Lanjut Belajar" ikonKanan="arrow-right" varian="kuning" onPress={() => router.push(`/visualisasi/${sesi.slug}?lanjut=1`)} />
      </LinearGradient>
    );
  }

  // Belum ada sesi: ajak mulai dari rekomendasi berikutnya.
  const target = konten.algoritma.find((a) => a.slug === rekomendasi?.slug) ?? konten.algoritma[0];
  const tujuan = (rekomendasi?.langkah ?? 'materi') as 'materi' | 'visualisasi' | 'tebak' | 'kuis';
  const jalur: string = {
    materi: `/materi/${target.slug}`,
    visualisasi: `/visualisasi/${target.slug}`,
    tebak: `/tebak/${target.slug}`,
    kuis: `/kuis/${target.slug}`,
  }[tujuan];
  return (
    <LinearGradient colors={[warna.primerTerang, '#374486']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={gaya.hero}>
      <View style={gaya.heroAtas}>
        <Chip teks={rekomendasi ? 'Langkah berikutnya' : 'Semua dikuasai'} ikon="flag-outline" nada="transparan" />
        <Chip teks={`Modul ${target.urutan}`} nada="transparan" huruf="biasa" />
      </View>
      <Teks style={gaya.heroJudul}>{rekomendasi ? target.nama : 'Hebat sekali!'}</Teks>
      <Teks style={gaya.heroSub}>{rekomendasi ? `${rekomendasi.teks}. ${target.deskripsiSingkat}.` : 'Kamu sudah menguasai semua algoritma. Ulangi latihan kapan saja.'}</Teks>
      <Tombol
        judul={rekomendasi ? 'Mulai Belajar' : 'Latihan Lagi'}
        ikonKanan="arrow-right"
        varian="kuning"
        onPress={() => router.push(rekomendasi ? jalur : `/tebak/${target.slug}`)}
      />
    </LinearGradient>
  );
}

export default function Beranda() {
  const router = useRouter();
  const status = useAplikasi((s) => s.status);
  const profil = useAplikasi((s) => s.profil);
  const ringkasan = useAplikasi((s) => s.ringkasan);
  const konten = useAplikasi((s) => s.konten);
  const slugAktif = useAplikasi((s) => s.sesiTerakhir?.slug ?? null);
  const progres = new Map(ringkasan.algoritma.map((a) => [a.slug, a]));

  return (
    <Halaman header={<HeaderTab sub="Beranda" />}>
      {status === 'memuat' ? (
        <MemuatSederhana />
      ) : (
        <>
          <View style={{ gap: 8 }}>
            <View style={gaya.sapaBaris}>
              <Teks varian="judulBesar" style={{ flex: 1, fontSize: 27, minWidth: 180 }} numberOfLines={2}>
                Halo, {profil?.nama ?? 'Teman'}! 👋
              </Teks>
              <Chip teks={`Level ${ringkasan.level.level} • ${ringkasan.poin} XP`} ikon="star-circle" nada="primer" besar huruf="biasa" style={{ marginTop: 2 }} />
            </View>
            <Teks varian="isi">Mau latihan apa hari ini?</Teks>
            <Chip
              teks={ringkasan.streak.jumlah > 0 ? `${ringkasan.streak.jumlah} hari berturut-turut` : 'Mulai streak hari ini'}
              ikon="fire"
              nada="kuning"
              besar
              huruf="biasa"
              style={{ marginTop: 4 }}
            />
          </View>

          <KartuLanjut />

          <View>
            <Teks varian="judul">Peta Algoritma</Teks>
            <Teks varian="isiKecil" style={{ marginBottom: 14 }}>
              Jalur belajar semester ini
            </Teks>
            <View style={{ gap: 12 }}>
              {konten.algoritma.map((a, i) => {
                const p = progres.get(a.slug);
                const aktif = slugAktif === a.slug && p?.status !== 'dikuasai';
                return (
                  <View key={a.slug}>
                    {i > 0 ? <View style={gaya.penghubung} /> : null}
                    <Kartu onPress={() => router.push(`/materi/${a.slug}`)} aksesLabel={a.nama} style={[gaya.peta, aktif && gaya.petaAktif]} latar={aktif ? warna.kuningLembut : warna.putih}>
                      <IkonAlgoritma slug={a.slug} ikon={a.ikon} aktif={aktif} />
                      <View style={{ flex: 1, gap: 2 }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                          <Teks varian="subjudul" style={{ flex: 1 }} numberOfLines={1}>
                            {a.nama}
                          </Teks>
                          <ChipStatus progres={p} slugAktif={slugAktif} />
                        </View>
                        <Teks varian="isiKecil" numberOfLines={1}>
                          {a.deskripsiSingkat}
                        </Teks>
                      </View>
                    </Kartu>
                  </View>
                );
              })}
            </View>
          </View>

          <LinearGradient colors={[warna.kuningLembut, warna.putih]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={gaya.kilat}>
            <KotakIkon ikon="lightning-bolt" latar={warna.kuning} warnaIkon={warna.padaKuning} ukuran={56} bulat />
            <View style={{ flex: 1 }}>
              <Teks varian="subjudul">Tantangan Kilat</Teks>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                <Ikon nama="timer-outline" ukuran={16} warna={warna.teksSekunder} />
                <Teks varian="isiKecil">3 soal • ±2 menit</Teks>
              </View>
            </View>
            <Tombol judul="Mulai" ikonKanan="play" kecil onPress={() => router.push('/tebak/acak?mode=kilat')} />
          </LinearGradient>

          <Kartu style={{ flexDirection: 'row', gap: 14 }}>
            <KotakIkon ikon="lightbulb-on-outline" latar={warna.kuningWadah} warnaIkon={warna.padaKuning} ukuran={48} />
            <View style={{ flex: 1, gap: 4 }}>
              <Teks style={{ fontFamily: font.teksSemi, fontSize: 16, color: warna.teks }}>Tips Tracing Hari Ini</Teks>
              <Teks varian="isi">{tipsHariIni()}</Teks>
            </View>
          </Kartu>
        </>
      )}
    </Halaman>
  );
}

const gaya = StyleSheet.create({
  sapaBaris: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, flexWrap: 'wrap' },
  hero: { borderRadius: radius.kartu + 4, padding: 20, gap: 12, ...bayangan },
  heroAtas: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  heroJudul: { fontFamily: font.judul, fontSize: 30, color: warna.putih, letterSpacing: -0.4 },
  heroSub: { fontFamily: font.teks, fontSize: 14.5, lineHeight: 21, color: warna.primerWadah },
  heroPanel: { backgroundColor: 'rgba(23, 35, 81, 0.35)', borderRadius: radius.besar, padding: 16, gap: 12 },
  heroArray: { fontFamily: font.mono, fontSize: 14, color: warna.putih, flexShrink: 1 },
  heroKecil: { fontFamily: font.teks, fontSize: 14, color: warna.primerWadah },
  penghubung: { position: 'absolute', left: 46, top: -12, width: 2, height: 12, backgroundColor: warna.permukaanTinggi },
  peta: { flexDirection: 'row', alignItems: 'center', gap: 16, paddingVertical: 18 },
  petaAktif: { borderWidth: 1, borderColor: warna.kuningWadah },
  kilat: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 18, borderRadius: radius.kartu, ...bayangan },
});
