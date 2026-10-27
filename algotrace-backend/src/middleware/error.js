// Penanganan rute yang tidak ada dan semua kesalahan.
// Format kesalahan selalu: { "error": { "kode": "...", "pesan": "...", "detail": [...] } }
import { AppError } from '../utils/AppError.js';
import { TraceError } from '../shared/trace/index.js';

export function ruteTidakAda(req, res) {
  res.status(404).json({
    error: { kode: 'RUTE_TIDAK_ADA', pesan: `Endpoint ${req.method} ${req.originalUrl} tidak ada.` },
  });
}

// Express mengenali penangan kesalahan dari 4 parameternya, jadi `next` harus tetap ada.
// eslint-disable-next-line no-unused-vars
export function penangananKesalahan(err, req, res, next) {
  if (err instanceof AppError) {
    return res.status(err.status).json({
      error: { kode: err.kode, pesan: err.message, ...(err.detail ? { detail: err.detail } : {}) },
    });
  }
  if (err instanceof TraceError) {
    return res.status(400).json({ error: { kode: 'INPUT_TIDAK_VALID', pesan: err.message } });
  }
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: { kode: 'JSON_TIDAK_VALID', pesan: 'Body permintaan bukan JSON yang valid.' } });
  }
  if (err.type === 'entity.too.large') {
    return res.status(413).json({ error: { kode: 'TERLALU_BESAR', pesan: 'Data yang dikirim terlalu besar.' } });
  }

  console.error(err);
  res.status(500).json({ error: { kode: 'KESALAHAN_SERVER', pesan: 'Terjadi kesalahan di server. Coba lagi nanti.' } });
}
