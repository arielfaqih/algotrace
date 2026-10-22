// Menyusun aplikasi Express: keamanan dasar, parser JSON, rute, dan penanganan kesalahan.
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import config from './config/index.js';
import routes from './routes/index.js';
import { ruteTidakAda, penangananKesalahan } from './middleware/error.js';

export function buatApp() {
  const app = express();

  app.use(helmet());
  app.use(cors({ origin: config.corsOrigin === '*' ? true : config.corsOrigin.split(',').map((o) => o.trim()) }));
  app.use(express.json({ limit: '100kb' }));
  if (config.env === 'development') app.use(morgan('dev'));

  app.get('/', (req, res) => {
    res.json({
      data: {
        nama: 'AlgoTrace API',
        deskripsi: 'Backend aplikasi belajar algoritma dengan tracing interaktif.',
        dokumentasi: 'Lihat docs/API.md di folder proyek.',
        cekKesehatan: '/api/health',
      },
    });
  });

  app.use('/api', routes);
  app.use(ruteTidakAda);
  app.use(penangananKesalahan);

  return app;
}
