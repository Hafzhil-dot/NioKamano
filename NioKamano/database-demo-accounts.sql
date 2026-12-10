-- Akun demo NioKamano.
-- Jalankan pada database DEMO / pengujian, bukan database produksi.
-- Pastikan tabel users memiliki kolom: nama, email, password_hash, role.
-- Password akun: NioDemo2026! dan AdminDemo2026!

INSERT INTO users (nama, email, password_hash, role)
VALUES
('Demo Pembeli', 'demo@niokamano.test', '$2y$12$ENJF7sPrnjVtcwxBq8lE6Oowc89vWJTk8ifg5d9pMsCBNwqLynlXi', 'user'),
('Demo Admin', 'admin-demo@niokamano.test', '$2y$12$DnR85LoNHnaqEhUsJPbLtOZrAOl0BNb0T1Yu93Gm5M5KDti/iWnhG', 'admin')
ON DUPLICATE KEY UPDATE
 nama = VALUES(nama), password_hash = VALUES(password_hash), role = VALUES(role);
