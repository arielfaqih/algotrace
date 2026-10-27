// Klien untuk backend AlgoTrace. Semua alamat dan format respons ada di docs/API.md backend.
// Backend bersifat opsional: tanpa server pun aplikasi tetap berjalan penuh.

export class GalatApi extends Error {
  status?: number;
  kode?: string;
  constructor(pesan: string, status?: number, kode?: string) {
    super(pesan);
    this.name = 'GalatApi';
    this.status = status;
    this.kode = kode;
  }
}

/**
 * Merapikan alamat server yang diketik pengguna.
 * "192.168.1.10:3000" → "http://192.168.1.10:3000/api"
 */
export function rapikanAlamat(teks: string): string {
  let alamat = teks.trim();
  if (!alamat) return '';
  if (!/^https?:\/\//i.test(alamat)) alamat = `http://${alamat}`;
  alamat = alamat.replace(/\/+$/, '');
  if (!/\/api$/i.test(alamat)) alamat = `${alamat}/api`;
  return alamat;
}

type Opsi = {
  metode?: 'GET' | 'POST' | 'PATCH';
  token?: string | null;
  body?: unknown;
  batasWaktu?: number;
};

export async function panggilApi<T>(alamatDasar: string, jalur: string, { metode = 'GET', token, body, batasWaktu = 10000 }: Opsi = {}): Promise<T> {
  if (!alamatDasar) throw new GalatApi('Alamat server belum diatur. Isi dulu di Profil, bagian Server.');

  const kontrol = new AbortController();
  const pengatur = setTimeout(() => kontrol.abort(), batasWaktu);
  let res: Response;
  try {
    res = await fetch(alamatDasar + jalur, {
      method: metode,
      headers: {
        Accept: 'application/json',
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: kontrol.signal,
    });
  } catch {
    throw new GalatApi('Tidak bisa terhubung ke server. Pastikan server menyala dan HP berada di Wi-Fi yang sama dengan laptop.');
  } finally {
    clearTimeout(pengatur);
  }

  let isi: { data?: T; error?: { kode: string; pesan: string } } | null = null;
  try {
    isi = await res.json();
  } catch {
    // respons kosong atau bukan JSON
  }
  if (!res.ok) {
    throw new GalatApi(isi?.error?.pesan ?? `Server membalas dengan kode ${res.status}.`, res.status, isi?.error?.kode);
  }
  return isi?.data as T;
}
