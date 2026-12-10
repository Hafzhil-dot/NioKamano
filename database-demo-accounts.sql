-- Akun demo NioKamano AUTOMOTIVE
-- Jalankan pada database DEMO melalui phpMyAdmin > tab SQL.
-- Aman dijalankan ulang: email yang sama akan diperbarui ke kredensial demo ini.
-- Jangan gunakan akun/password ini untuk lingkungan produksi.

INSERT INTO users (nama, email, password_hash, role)
VALUES
('Demo Pembeli', 'demo@niokamano.test', '$2y$12$Pg2CddBCf21EjOKM1Uw2h.mybkim.Wb6443F622C1ggYeUBV8t0Vi', 'user'),
('Demo Admin', 'admin-demo@niokamano.test', '$2y$12$xwE.R66sXywykFRtFQlbH.r86fxWpUlOBTbSyuZim8TJuppN7vXEW', 'admin')
ON DUPLICATE KEY UPDATE
    nama = VALUES(nama),
    password_hash = VALUES(password_hash),
    role = VALUES(role);
