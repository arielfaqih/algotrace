// Penyimpanan lokal di HP memakai AsyncStorage.
// Semua data disimpan sebagai teks JSON dengan kunci berawalan "algotrace:".
import AsyncStorage from '@react-native-async-storage/async-storage';

export const KUNCI = {
  profil: 'algotrace:profil',
  aktivitas: 'algotrace:aktivitas',
  sesi: 'algotrace:sesi-terakhir',
  akun: 'algotrace:akun',
  pengaturan: 'algotrace:pengaturan',
  konten: 'algotrace:konten',
  notifikasi: 'algotrace:notifikasi-dibaca',
} as const;

/** Membaca satu nilai. Melempar galat jika data rusak, agar layar "Data belum bisa dimuat" tampil. */
export async function bacaJson<T>(kunci: string): Promise<T | null> {
  const teks = await AsyncStorage.getItem(kunci);
  if (teks === null) return null;
  return JSON.parse(teks) as T;
}

export async function simpanJson(kunci: string, nilai: unknown): Promise<void> {
  try {
    if (nilai === null || nilai === undefined) await AsyncStorage.removeItem(kunci);
    else await AsyncStorage.setItem(kunci, JSON.stringify(nilai));
  } catch (err) {
    console.warn(`Gagal menyimpan ${kunci}`, err);
  }
}

export async function hapusSemua(): Promise<void> {
  await AsyncStorage.multiRemove(Object.values(KUNCI));
}
