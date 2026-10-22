// Diimpor paling awal oleh setiap file tes, sebelum konfigurasi aplikasi dibaca.
process.env.NODE_ENV = 'test';
process.env.DB_PATH = ':memory:';
process.env.JWT_SECRET = 'rahasia-khusus-pengujian';
process.env.KODE_DAFTAR_GURU = 'GURU-TES';
