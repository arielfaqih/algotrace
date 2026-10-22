// Kelas: guru membuat kelas, siswa bergabung dengan kode, guru memantau progres.
import { randomInt } from 'node:crypto';
import { db } from '../db/index.js';
import { AppError, tidakDitemukan } from '../utils/AppError.js';
import { formatProgres } from './progres.js';

// Tanpa huruf/angka yang mirip (0, O, 1, I) agar kode mudah dibacakan di kelas.
const KARAKTER_KODE = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export function buatKodeKelas() {
  for (;;) {
    let kode = '';
    for (let i = 0; i < 6; i++) kode += KARAKTER_KODE[randomInt(KARAKTER_KODE.length)];
    if (!db.prepare('SELECT 1 FROM kelas WHERE kode = ?').get(kode)) return kode;
  }
}

export function formatKelas(k) {
  return {
    id: k.id,
    nama: k.nama,
    kode: k.kode,
    guru: { id: k.guru_id, nama: k.nama_guru },
    jumlahSiswa: k.jumlah_siswa ?? 0,
    dibuatPada: k.dibuat_pada,
  };
}

const SQL_KELAS = `
  SELECT k.*, g.nama AS nama_guru,
         (SELECT COUNT(*) FROM anggota_kelas ak WHERE ak.kelas_id = k.id) AS jumlah_siswa
  FROM kelas k JOIN pengguna g ON g.id = k.guru_id`;

export function ambilKelas(id) {
  return db.prepare(`${SQL_KELAS} WHERE k.id = ?`).get(id);
}

export function daftarKelasGuru(guruId) {
  return db.prepare(`${SQL_KELAS} WHERE k.guru_id = ? ORDER BY k.dibuat_pada DESC`).all(guruId).map(formatKelas);
}

export function daftarKelasSiswa(siswaId) {
  return db
    .prepare(
      `${SQL_KELAS} JOIN anggota_kelas a ON a.kelas_id = k.id AND a.siswa_id = ?
       ORDER BY a.bergabung_pada DESC`,
    )
    .all(siswaId)
    .map(formatKelas);
}

export function adalahAnggota(kelasId, siswaId) {
  return Boolean(db.prepare('SELECT 1 FROM anggota_kelas WHERE kelas_id = ? AND siswa_id = ?').get(kelasId, siswaId));
}

/**
 * Mengambil kelas dan memastikan pengguna boleh mengaksesnya.
 * hanyaPemilik: hanya guru pembuat kelas. Selain itu, anggota kelas juga boleh.
 */
export function kelasDenganAkses(kelasId, pengguna, { hanyaPemilik = false } = {}) {
  const kelas = ambilKelas(kelasId);
  if (!kelas) throw tidakDitemukan('Kelas');
  const pemilik = kelas.guru_id === pengguna.id;
  if (pemilik) return kelas;
  if (!hanyaPemilik && adalahAnggota(kelasId, pengguna.id)) return kelas;
  throw new AppError(403, 'AKSES_DITOLAK', 'Kamu tidak memiliki akses ke kelas ini.');
}

export function anggotaKelas(kelasId) {
  return db
    .prepare(
      `SELECT p.id, p.nama, p.email, a.bergabung_pada FROM anggota_kelas a
       JOIN pengguna p ON p.id = a.siswa_id WHERE a.kelas_id = ? ORDER BY p.nama`,
    )
    .all(kelasId);
}

/**
 * Papan peringkat kelas.
 * periode 'semua' = seluruh poin, 'minggu' = poin 7 hari terakhir.
 */
export function peringkatKelas(kelasId, periode, penggunaId) {
  const sejak = periode === 'minggu' ? new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString() : null;
  const baris = db
    .prepare(
      `SELECT p.id, p.nama, COALESCE(SUM(akt.poin), 0) AS poin
       FROM anggota_kelas ak
       JOIN pengguna p ON p.id = ak.siswa_id
       LEFT JOIN aktivitas akt ON akt.pengguna_id = p.id AND (? IS NULL OR akt.dilakukan_pada >= ?)
       WHERE ak.kelas_id = ?
       GROUP BY p.id
       ORDER BY poin DESC, p.nama ASC`,
    )
    .all(sejak, sejak, kelasId);

  // Poin yang sama mendapat peringkat yang sama (1, 2, 2, 4).
  let peringkat = 0;
  return baris.map((b, i) => {
    if (i === 0 || b.poin !== baris[i - 1].poin) peringkat = i + 1;
    return { peringkat, id: b.id, nama: b.nama, poin: b.poin, saya: b.id === penggunaId };
  });
}

/** Tabel progres seluruh siswa per algoritma, untuk guru. */
export function progresKelas(kelasId) {
  const algoritma = db.prepare('SELECT slug, nama, kategori FROM algoritma ORDER BY urutan').all();
  const siswa = anggotaKelas(kelasId);
  const poin = new Map(
    db
      .prepare(
        `SELECT ak.siswa_id AS id, COALESCE(SUM(akt.poin), 0) AS poin
         FROM anggota_kelas ak LEFT JOIN aktivitas akt ON akt.pengguna_id = ak.siswa_id
         WHERE ak.kelas_id = ? GROUP BY ak.siswa_id`,
      )
      .all(kelasId)
      .map((r) => [r.id, r.poin]),
  );
  const barisProgres = db
    .prepare(
      `SELECT pr.*, 1 AS ada FROM progres pr
       JOIN anggota_kelas ak ON ak.siswa_id = pr.pengguna_id AND ak.kelas_id = ?`,
    )
    .all(kelasId);
  const peta = new Map(barisProgres.map((r) => [`${r.pengguna_id}:${r.algoritma}`, r]));

  const daftarSiswa = siswa.map((s) => ({
    id: s.id,
    nama: s.nama,
    poin: poin.get(s.id) ?? 0,
    progres: algoritma.map((a) => formatProgres({ ...a, ...(peta.get(`${s.id}:${a.slug}`) ?? {}) })),
  }));

  const rekap = algoritma.map((a, i) => {
    const hitung = { belum: 0, belajar: 0, dikuasai: 0 };
    for (const s of daftarSiswa) hitung[s.progres[i].status]++;
    return { slug: a.slug, nama: a.nama, ...hitung };
  });

  return { algoritma: algoritma.map(({ slug, nama }) => ({ slug, nama })), rekap, siswa: daftarSiswa };
}
