// Poin, level, dan lencana.
import { db } from '../db/index.js';
import config from '../config/index.js';
import { LEVEL, MIN_SOAL_TEBAK } from '../config/gamifikasi.js';

export function totalPoin(penggunaId) {
  return db.prepare('SELECT COALESCE(SUM(poin), 0) AS total FROM aktivitas WHERE pengguna_id = ?').get(penggunaId).total;
}

/** Menentukan level dari jumlah poin, beserta progres menuju level berikutnya. */
export function hitungLevel(poin) {
  let i = 0;
  while (i + 1 < LEVEL.length && poin >= LEVEL[i + 1].poinMinimal) i++;
  const kini = LEVEL[i];
  const berikut = LEVEL[i + 1] ?? null;
  return {
    level: kini.level,
    nama: kini.nama,
    poinMinimal: kini.poinMinimal,
    poinLevelBerikutnya: berikut ? berikut.poinMinimal : null,
    persenMenujuLevelBerikutnya: berikut
      ? Math.floor((100 * (poin - kini.poinMinimal)) / (berikut.poinMinimal - kini.poinMinimal))
      : 100,
  };
}

export function formatLencana(l, diperolehPada) {
  return {
    kode: l.kode,
    nama: l.nama,
    deskripsi: l.deskripsi,
    ikon: l.ikon,
    ...(diperolehPada !== undefined ? { diperoleh: Boolean(diperolehPada), diperolehPada: diperolehPada ?? null } : {}),
  };
}

const ada = (sql, ...param) => Boolean(db.prepare(sql).get(...param));

/** Apakah pengguna menguasai semua algoritma (atau semua dalam satu kategori)? */
function menguasaiSemua(penggunaId, kategori = null) {
  const r = db
    .prepare(
      `SELECT COUNT(*) AS total, COALESCE(SUM(p.dikuasai), 0) AS dikuasai
       FROM algoritma a
       LEFT JOIN progres p ON p.algoritma = a.slug AND p.pengguna_id = ?
       WHERE (? IS NULL OR a.kategori = ?)`,
    )
    .get(penggunaId, kategori, kategori);
  return r.total > 0 && r.dikuasai === r.total;
}

/** Syarat setiap lencana. Kuncinya harus sama dengan `kode` di src/data/lencana.js. */
export const SYARAT_LENCANA = {
  'langkah-pertama': (id) => ada('SELECT 1 FROM aktivitas WHERE pengguna_id = ? LIMIT 1', id),
  'pembaca-tekun': (id) => {
    const r = db
      .prepare(
        `SELECT (SELECT COUNT(*) FROM algoritma) AS total,
                (SELECT COUNT(*) FROM progres WHERE pengguna_id = ? AND materi_selesai = 1) AS selesai`,
      )
      .get(id);
    return r.total > 0 && r.selesai >= r.total;
  },
  'mata-elang': (id) =>
    ada(
      `SELECT 1 FROM aktivitas
       WHERE pengguna_id = ? AND jenis = 'tebak_langkah' AND benar = total AND total >= ? LIMIT 1`,
      id,
      MIN_SOAL_TEBAK,
    ),
  'nilai-sempurna': (id) => ada(`SELECT 1 FROM aktivitas WHERE pengguna_id = ? AND jenis = 'kuis' AND skor = 100 LIMIT 1`, id),
  'ahli-pencarian': (id) => menguasaiSemua(id, 'pencarian'),
  'ahli-pengurutan': (id) => menguasaiSemua(id, 'pengurutan'),
  'master-algotrace': (id) => menguasaiSemua(id),
  'rajin-berlatih': (id) =>
    db
      .prepare('SELECT COUNT(DISTINCT date(dilakukan_pada, ?)) AS hari FROM aktivitas WHERE pengguna_id = ?')
      .get(config.zonaWaktuSqlite, id).hari >= 3,
};

/** Memberikan lencana yang syaratnya baru terpenuhi. Mengembalikan daftar lencana baru. */
export function periksaLencana(penggunaId) {
  const dimiliki = new Set(
    db.prepare('SELECT lencana FROM lencana_pengguna WHERE pengguna_id = ?').all(penggunaId).map((r) => r.lencana),
  );
  const simpan = db.prepare('INSERT INTO lencana_pengguna (pengguna_id, lencana) VALUES (?, ?)');
  const baru = [];
  for (const l of db.prepare('SELECT * FROM lencana ORDER BY urutan').all()) {
    if (dimiliki.has(l.kode)) continue;
    const syarat = SYARAT_LENCANA[l.kode];
    if (syarat && syarat(penggunaId)) {
      simpan.run(penggunaId, l.kode);
      baru.push(formatLencana(l));
    }
  }
  return baru;
}
