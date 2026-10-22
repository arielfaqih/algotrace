/**
 * Kesalahan yang sudah diperkirakan dan aman ditampilkan ke pengguna.
 * Contoh: throw new AppError(404, 'TIDAK_DITEMUKAN', 'Kelas tidak ditemukan.')
 */
export class AppError extends Error {
  constructor(status, kode, pesan, detail) {
    super(pesan);
    this.name = 'AppError';
    this.status = status;
    this.kode = kode;
    this.detail = detail;
  }
}

export const tidakDitemukan = (apa) => new AppError(404, 'TIDAK_DITEMUKAN', `${apa} tidak ditemukan.`);
