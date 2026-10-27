// State utama aplikasi (memakai zustand).
//
// Prinsip offline-first:
// - Semua data (nama, riwayat aktivitas, sesi terakhir) disimpan di HP.
// - Poin, level, streak, dan lencana dihitung di HP dari riwayat aktivitas,
//   memakai modul yang sama dengan server (src/shared/gamifikasi).
// - Akun bersifat opsional. Jika terhubung, aktivitas dikirim ke server sebagai cadangan
//   dan bisa dipulihkan di HP lain.
import { randomUUID } from 'expo-crypto';
import { create } from 'zustand';
import { hitungProgres, lencanaBaru as cariLencanaBaru } from '@/shared/gamifikasi';
import { ALGORITMA, LENCANA, TIPS, KUTIPAN } from '@/shared/konten';
import { DAFTAR_ALGORITMA } from '@/shared/trace';
import type { Akun, Aktivitas, Konten, LencanaPengguna, Ringkasan, SesiVisualisasi } from '@/lib/tipe';
import { GalatApi, panggilApi, rapikanAlamat } from './api';
import { KUNCI, bacaJson, hapusSemua, simpanJson } from './penyimpanan';

/** Konten bawaan yang ikut terpasang di aplikasi, jadi bisa dipakai tanpa internet. */
export const KONTEN_BAWAAN: Konten = {
  versi: 'bawaan',
  algoritma: ALGORITMA as unknown as Konten['algoritma'],
  lencana: LENCANA,
  tips: TIPS,
  kutipan: KUTIPAN,
};

type Profil = { nama: string; dibuatPada: string };
type Pengaturan = { alamatServer: string };
type StatusMuat = 'memuat' | 'siap' | 'gagal';

/** Data aktivitas baru tanpa clientId dan waktu (diisi otomatis). */
export type AktivitasBaru = Omit<Aktivitas, 'clientId' | 'dilakukanPada' | 'tersinkron'>;

export type HasilCatat = {
  poin: number;
  lencanaBaru: LencanaPengguna[];
  sebelum: Ringkasan;
  sesudah: Ringkasan;
  algoritmaDikuasai: boolean;
};

type State = {
  status: StatusMuat;
  galat: string | null;
  profil: Profil | null;
  aktivitas: Aktivitas[];
  ringkasan: Ringkasan;
  konten: Konten;
  sesiTerakhir: SesiVisualisasi | null;
  akun: Akun | null;
  pengaturan: Pengaturan;
  notifikasiDibacaPada: string | null;
  sinkron: { berjalan: boolean; pesan: string | null };

  muat: () => Promise<void>;
  simpanNama: (nama: string) => Promise<void>;
  catat: (aktivitas: AktivitasBaru) => Promise<HasilCatat>;
  simpanSesi: (sesi: SesiVisualisasi | null) => void;
  tandaiNotifikasiDibaca: () => void;
  simpanAlamatServer: (teks: string) => Promise<string>;
  tesKoneksi: () => Promise<string>;
  masuk: (email: string, kataSandi: string) => Promise<void>;
  daftar: (email: string, kataSandi: string) => Promise<void>;
  keluar: () => Promise<void>;
  sinkronkan: () => Promise<void>;
  perbaruiKonten: () => Promise<void>;
  hapusProgres: () => Promise<void>;
};

/** Menghitung ulang progres dari seluruh riwayat aktivitas. */
function hitung(aktivitas: Aktivitas[], konten: Konten) {
  return hitungProgres(aktivitas, {
    algoritma: konten.algoritma,
    lencana: konten.lencana,
    sekarang: Date.now(),
    offsetMenit: -new Date().getTimezoneOffset(),
  });
}

/** Konten dari server hanya dipakai jika bentuknya benar dan algoritmanya dikenal aplikasi. */
function kontenValid(k: unknown): k is Konten {
  const c = k as Konten;
  return (
    !!c &&
    typeof c.versi === 'string' &&
    Array.isArray(c.algoritma) &&
    c.algoritma.length > 0 &&
    c.algoritma.every((a) => a.slug in DAFTAR_ALGORITMA && Array.isArray(a.kuis) && Array.isArray(a.materi)) &&
    Array.isArray(c.lencana) &&
    Array.isArray(c.tips)
  );
}

/** Bentuk aktivitas yang dikirim ke POST /api/aktivitas. */
function keFormatApi(a: Aktivitas) {
  return {
    clientId: a.clientId,
    jenis: a.jenis,
    algoritma: a.algoritma,
    dilakukanPada: a.dilakukanPada,
    ...(a.durasiDetik !== undefined ? { durasiDetik: Math.min(Math.round(a.durasiDetik), 14400) } : {}),
    ...(a.jenis === 'tebak_langkah' ? { benar: a.benar, total: a.total } : {}),
    ...(a.jenis === 'kuis' ? { jawaban: a.jawaban } : {}),
  };
}

const ALAMAT_BAWAAN = rapikanAlamat(process.env.EXPO_PUBLIC_API_URL ?? '');

export const useAplikasi = create<State>()((set, get) => {
  /** Mengganti daftar aktivitas, menghitung ulang progres, dan menyimpannya. */
  async function gantiAktivitas(aktivitas: Aktivitas[]) {
    const hasil = hitung(aktivitas, get().konten);
    set({ aktivitas, ringkasan: hasil.ringkasan });
    await simpanJson(KUNCI.aktivitas, aktivitas);
    return hasil;
  }

  async function simpanAkun(akun: Akun | null) {
    set({ akun });
    await simpanJson(KUNCI.akun, akun);
  }

  /** Mengunduh riwayat dari server dan menggabungkannya dengan riwayat di HP. */
  async function pulihkan() {
    const { akun, pengaturan } = get();
    if (!akun) return;
    const dariServer = await panggilApi<Aktivitas[]>(pengaturan.alamatServer, '/aktivitas?batas=1000', { token: akun.token });
    const lokal = new Set(get().aktivitas.map((a) => a.clientId));
    const baru = dariServer
      .filter((a) => !lokal.has(a.clientId))
      .map((a) => ({
        clientId: a.clientId,
        jenis: a.jenis,
        algoritma: a.algoritma,
        dilakukanPada: a.dilakukanPada,
        ...(a.benar !== null && a.benar !== undefined ? { benar: a.benar, total: a.total, skor: a.skor } : {}),
        ...(a.durasiDetik ? { durasiDetik: a.durasiDetik } : {}),
        tersinkron: true,
      }));
    if (baru.length > 0) await gantiAktivitas([...get().aktivitas, ...baru]);
  }

  async function setelahLogin(data: { token: string; pengguna: Akun['pengguna'] }) {
    await simpanAkun({ token: data.token, pengguna: data.pengguna, terakhirSinkron: null });
    await get().sinkronkan();
    await pulihkan();
  }

  return {
    status: 'memuat',
    galat: null,
    profil: null,
    aktivitas: [],
    ringkasan: hitung([], KONTEN_BAWAAN).ringkasan,
    konten: KONTEN_BAWAAN,
    sesiTerakhir: null,
    akun: null,
    pengaturan: { alamatServer: ALAMAT_BAWAAN },
    notifikasiDibacaPada: null,
    sinkron: { berjalan: false, pesan: null },

    async muat() {
      set({ status: 'memuat', galat: null });
      try {
        const [profil, aktivitas, sesi, akun, pengaturan, konten, notif] = await Promise.all([
          bacaJson<Profil>(KUNCI.profil),
          bacaJson<Aktivitas[]>(KUNCI.aktivitas),
          bacaJson<SesiVisualisasi>(KUNCI.sesi),
          bacaJson<Akun>(KUNCI.akun),
          bacaJson<Pengaturan>(KUNCI.pengaturan),
          bacaJson<Konten>(KUNCI.konten),
          bacaJson<string>(KUNCI.notifikasi),
        ]);
        if (aktivitas !== null && !Array.isArray(aktivitas)) throw new Error('Riwayat aktivitas rusak.');
        const kontenDipakai = kontenValid(konten) ? konten : KONTEN_BAWAAN;
        const daftar = aktivitas ?? [];
        set({
          profil,
          konten: kontenDipakai,
          aktivitas: daftar,
          ringkasan: hitung(daftar, kontenDipakai).ringkasan,
          sesiTerakhir: sesi,
          akun,
          pengaturan: { alamatServer: pengaturan?.alamatServer ?? ALAMAT_BAWAAN },
          notifikasiDibacaPada: notif,
          status: 'siap',
        });
      } catch (err) {
        console.warn('Gagal memuat data', err);
        set({ status: 'gagal', galat: err instanceof Error ? err.message : String(err) });
        return;
      }
      // Pekerjaan latar: tidak perlu ditunggu dan boleh gagal tanpa mengganggu.
      void get().perbaruiKonten();
      void get().sinkronkan();
    },

    async simpanNama(nama) {
      const bersih = nama.trim().slice(0, 40);
      const profil = { nama: bersih, dibuatPada: get().profil?.dibuatPada ?? new Date().toISOString() };
      set({ profil });
      await simpanJson(KUNCI.profil, profil);
      const { akun, pengaturan } = get();
      if (akun && bersih.length >= 2) {
        panggilApi(pengaturan.alamatServer, '/auth/saya', { metode: 'PATCH', token: akun.token, body: { nama: bersih } }).catch(() => {});
      }
    },

    async catat(input) {
      const sebelum = get().ringkasan;
      const baru: Aktivitas = { ...input, clientId: randomUUID(), dilakukanPada: new Date().toISOString(), tersinkron: false };
      const hasil = await gantiAktivitas([...get().aktivitas, baru]);
      void get().sinkronkan();
      return {
        poin: (hasil.poinPerAktivitas as Record<string, number>)[baru.clientId] ?? 0,
        lencanaBaru: cariLencanaBaru(sebelum, hasil.ringkasan),
        sebelum,
        sesudah: hasil.ringkasan,
        algoritmaDikuasai: (hasil.dikuasaiOleh as Record<string, string>)[baru.algoritma] === baru.clientId,
      };
    },

    simpanSesi(sesi) {
      set({ sesiTerakhir: sesi });
      void simpanJson(KUNCI.sesi, sesi);
    },

    tandaiNotifikasiDibaca() {
      const waktu = new Date().toISOString();
      set({ notifikasiDibacaPada: waktu });
      void simpanJson(KUNCI.notifikasi, waktu);
    },

    async simpanAlamatServer(teks) {
      const alamatServer = rapikanAlamat(teks);
      set({ pengaturan: { alamatServer } });
      await simpanJson(KUNCI.pengaturan, { alamatServer });
      return alamatServer;
    },

    async tesKoneksi() {
      const data = await panggilApi<{ status: string; versiKonten: string }>(get().pengaturan.alamatServer, '/health', { batasWaktu: 6000 });
      return data.status;
    },

    async masuk(email, kataSandi) {
      const data = await panggilApi<{ token: string; pengguna: Akun['pengguna'] }>(get().pengaturan.alamatServer, '/auth/masuk', {
        metode: 'POST',
        body: { email, kataSandi },
      });
      await setelahLogin(data);
    },

    async daftar(email, kataSandi) {
      const nama = get().profil?.nama ?? 'Pengguna';
      const data = await panggilApi<{ token: string; pengguna: Akun['pengguna'] }>(get().pengaturan.alamatServer, '/auth/daftar', {
        metode: 'POST',
        body: { nama: nama.length >= 2 ? nama : `${nama} AlgoTrace`, email, kataSandi },
      });
      await setelahLogin(data);
    },

    async keluar() {
      // Data di HP tetap disimpan; hanya hubungan dengan akun yang diputus.
      await simpanAkun(null);
      set({ sinkron: { berjalan: false, pesan: null } });
    },

    async sinkronkan() {
      const { akun, pengaturan, sinkron } = get();
      if (!akun || !pengaturan.alamatServer || sinkron.berjalan) return;
      set({ sinkron: { berjalan: true, pesan: null } });
      try {
        const antrean = get().aktivitas.filter((a) => !a.tersinkron);
        for (let i = 0; i < antrean.length; i += 50) {
          const kiriman = antrean.slice(i, i + 50);
          const data = await panggilApi<{ hasil: { clientId: string; status: string }[] }>(pengaturan.alamatServer, '/aktivitas', {
            metode: 'POST',
            token: akun.token,
            body: { aktivitas: kiriman.map(keFormatApi) },
          });
          // Diterima, duplikat, maupun ditolak sama-sama tidak perlu dikirim ulang.
          const selesai = new Set(data.hasil.map((h) => h.clientId));
          await gantiAktivitas(get().aktivitas.map((a) => (selesai.has(a.clientId) ? { ...a, tersinkron: true } : a)));
        }
        const akunKini = get().akun;
        if (akunKini) await simpanAkun({ ...akunKini, terakhirSinkron: new Date().toISOString() });
        set({ sinkron: { berjalan: false, pesan: null } });
      } catch (err) {
        let pesan = err instanceof Error ? err.message : 'Sinkronisasi gagal.';
        if (err instanceof GalatApi && err.status === 401) pesan = 'Sesi akun berakhir. Keluar lalu masuk lagi untuk melanjutkan sinkronisasi.';
        set({ sinkron: { berjalan: false, pesan } });
      }
    },

    async perbaruiKonten() {
      const { pengaturan, konten } = get();
      if (!pengaturan.alamatServer) return;
      try {
        const { versi } = await panggilApi<{ versi: string }>(pengaturan.alamatServer, '/konten/versi', { batasWaktu: 5000 });
        if (versi === konten.versi) return;
        const baru = await panggilApi<Konten>(pengaturan.alamatServer, '/konten');
        if (!kontenValid(baru)) return;
        set({ konten: baru, ringkasan: hitung(get().aktivitas, baru).ringkasan });
        await simpanJson(KUNCI.konten, baru);
      } catch {
        // Tidak ada server atau sedang offline: tetap pakai konten yang ada.
      }
    },

    async hapusProgres() {
      await hapusSemua();
      set({
        profil: null,
        aktivitas: [],
        ringkasan: hitung([], KONTEN_BAWAAN).ringkasan,
        konten: KONTEN_BAWAAN,
        sesiTerakhir: null,
        akun: null,
        pengaturan: { alamatServer: ALAMAT_BAWAAN },
        notifikasiDibacaPada: null,
        sinkron: { berjalan: false, pesan: null },
      });
    },
  };
});

/** Algoritma berdasarkan slug, dari konten yang sedang dipakai. */
export function useAlgoritma(slug: string | undefined) {
  return useAplikasi((s) => s.konten.algoritma.find((a) => a.slug === slug) ?? null);
}

/** Jumlah peristiwa (lencana atau naik level) yang belum dilihat di layar Notifikasi. */
export function useAdaNotifikasiBaru() {
  return useAplikasi((s) => {
    const terbaru = s.ringkasan.peristiwa[0]?.waktu;
    if (!terbaru) return false;
    return !s.notifikasiDibacaPada || terbaru > s.notifikasiDibacaPada;
  });
}
