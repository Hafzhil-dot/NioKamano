# NioKamano AUTOMOTIVE (Kelompok 12)

Website jual beli mobil bekas. Fitur: katalog & detail mobil, jual mobil (pengajuan), login/daftar,
pengajuan pembelian + riwayat, dan dashboard admin dengan 4 laporan
(penjualan terbanyak 3 bulan, merek terlaris 1 tahun, marketing berprestasi 1 tahun, reward marketing terbaik).

## Cara membuka (tanpa hosting, tanpa instal apa pun)
Aplikasi ini berjalan langsung di **GitHub Pages**:
`https://USERNAME.github.io/NAMA-REPO/`

Di GitHub Pages tidak ada PHP/MySQL, jadi file `static-api.js` meniru seluruh API di browser
(**MODE DEMO**). Data awal sama dengan `database/niokamano_db.sql`; perubahan yang Anda buat
(daftar, pesan mobil, terima pengajuan, dll.) hanya tersimpan di browser Anda dan bisa dikembalikan
lewat tautan **Reset data demo** di bagian atas halaman.

## Akun demo
| Peran | Email | Password |
|---|---|---|
| Admin | `admin-demo@niokamano.test` | `AdminDemo2026!` |
| User  | `demo@niokamano.test` | `NioDemo2026!` |

Di halaman Login tersedia tombol **Coba akun** untuk mengisi otomatis.

Hal yang bisa dicoba:
- **Admin**: login -> Dashboard -> lihat 4 laporan, terima/tolak pengajuan jual mobil, konfirmasi/tolak pesanan pembelian (mobil jadi *terjual* dan masuk laporan).
- **User**: login -> buka detail mobil -> ajukan pembelian -> lihat di *Riwayat Pembelian*.
- Pengunjung: katalog + filter, form Jual Mobil, Daftar akun baru.

## Menjalankan versi PHP + MySQL (XAMPP)
1. Salin folder ke `C:\xampp\htdocs\app_JualBeli`.
2. Jalankan **Apache** dan **MySQL** di XAMPP.
3. phpMyAdmin -> Import -> `database/niokamano_db.sql`.
4. Buka `http://localhost/app_JualBeli/` (bukan `file://`).
   Di `localhost` mode demo otomatis **mati** dan data diambil dari MySQL.
5. Koneksi database ada di `api/config.php` (default `root` tanpa password).

Untuk memaksa mode demo: tambahkan `?demo=1` pada URL. Untuk reset: `?reset-demo=1`.

## Catatan
- Login pada mode demo hanya simulasi di browser, **bukan** keamanan sungguhan.
- Laporan memakai tanggal relatif terhadap hari ini, sehingga selalu terisi.
- Nilai reward = penjualan 50% + presensi 30% + review 20%.

## Struktur
`*.html`, `style.css`, `script.js`, `cars.js` (frontend) - `static-api.js` (mesin demo) - `api/` (PHP) - `database/` (SQL) - `Picture/`
