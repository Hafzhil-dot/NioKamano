# NioKamano AUTOMOTIVE

Website jual beli mobil. Repository ini menyimpan source code lengkap frontend (HTML/CSS/JavaScript), backend PHP, aset gambar, dan file SQL untuk akun demo.

## Fitur yang tersedia pada source

- Beranda, katalog mobil, pencarian/filter, dan detail kendaraan.
- Pendaftaran dan login pengguna.
- Pengajuan penjualan mobil oleh pengunjung.
- Dashboard admin untuk meninjau pengajuan penjual.
- Pengajuan pembelian mobil oleh pengguna yang login.
- Riwayat pembelian pengguna.
- Dashboard admin untuk memproses pengajuan pembelian.
- Pencatatan transaksi dan laporan admin.
- FAQ dan halaman informasi.

> Source code menyertakan fitur-fitur di atas. Fitur yang memerlukan database hanya akan berjalan setelah backend PHP dan database MySQL dipasang serta dikonfigurasi.

## Penting: GitHub Pages tidak menjalankan PHP/MySQL

GitHub cocok untuk menyimpan source code, kolaborasi, version control, dan dokumentasi. GitHub Pages hanya melayani file statis; endpoint `api/*.php`, session login, dan database MySQL tidak berjalan di GitHub Pages.

Agar semua fitur tetap aktif, gunakan susunan berikut:

- **GitHub repository:** simpan source code dan riwayat perubahan.
- **Hosting PHP + MySQL:** jalankan website lengkap, termasuk folder `api/` dan database.

Jika frontend dipindahkan ke GitHub Pages sementara API tetap di domain hosting lain, autentikasi berbasis PHP session dapat terhambat oleh kebijakan cookie lintas situs. Karena itu, untuk demo dengan semua fitur, rekomendasinya jalankan keseluruhan website pada satu domain hosting PHP (misalnya hosting NioKamano yang sudah digunakan), dan tautkan repository GitHub sebagai source code.

## Struktur proyek

```text
NioKamano-GitHub/
├── api/                    # Backend PHP
│   ├── config.php          # Membaca konfigurasi lokal yang tidak di-commit
│   ├── config.local.example.php
│   └── *.php
├── Picture/                # Aset gambar mobil dan banner
├── index.html
├── mobil.html
├── detail-mobil.html
├── jual-mobil.html
├── login.html
├── daftar.html
├── admin.html
├── riwayat-pembelian.html
├── faq.html
├── cars.js
├── script.js
├── style.css
└── database-demo-accounts.sql
```

## Cara memasang pada hosting PHP + MySQL

1. Buat database MySQL di panel hosting.
2. Import struktur dan data database proyek yang sesuai ke database tersebut. Pastikan tabel `users`, `cars`, `seller_submissions`, `purchase_orders`, `sales`, `marketing`, `presensi`, dan `reviews` tersedia sesuai endpoint yang digunakan.
3. Upload isi folder repository ke `htdocs`, `public_html`, atau document root hosting.
4. Di folder `api/`, salin `config.local.example.php` menjadi `config.local.php`.
5. Edit `api/config.local.php` dan masukkan host, nama database, username, serta password database dari panel hosting. Jangan mengunggah `config.local.php` ke GitHub.
6. Pastikan HTTPS aktif.
7. Buka `api/test-koneksi.php` untuk menguji koneksi database.
8. Uji katalog, pendaftaran, login, pengajuan penjualan, pembelian, riwayat, dan dashboard admin.

**Catatan:** ZIP source ini tidak menyertakan dump struktur database. Gunakan database proyek yang sudah dibuat sebelumnya atau ekspor database milikmu melalui phpMyAdmin. Jangan menjalankan file SQL akun demo sebelum tabel `users` tersedia.

## Akun demo

File `database-demo-accounts.sql` menambahkan akun demo berikut ke tabel `users`:

| Peran | Email | Password |
|---|---|---|
| Pembeli | `demo@niokamano.test` | `NioDemo2026!` |
| Admin | `admin-demo@niokamano.test` | `AdminDemo2026!` |

Cara memasang:

1. Buka phpMyAdmin dan pilih database DEMO.
2. Pastikan tabel `users` memiliki kolom `nama`, `email`, `password_hash`, dan `role` serta email memiliki indeks unik.
3. Buka tab SQL, lalu jalankan isi `database-demo-accounts.sql`.
4. Coba login melalui halaman `login.html`.

**Keamanan:** akun admin demo memberi hak mengelola pengajuan dan transaksi. Gunakan hanya pada database demonstrasi yang terpisah dari data pelanggan sebenarnya. Jangan gunakan password demo untuk akun produksi; hapus akun demo setelah presentasi atau ganti passwordnya.

## Mengunggah ke GitHub secara manual

1. Buat repository baru di GitHub, misalnya `NioKamano`.
2. Pilih repository Public jika source ingin dilihat dosen/penguji.
3. Ekstrak ZIP ini.
4. Buka repository GitHub, pilih **Add file → Upload files**.
5. Upload seluruh isi folder `NioKamano-GitHub` (bukan folder pembungkusnya jika ingin file tampil langsung di root repository).
6. Isi pesan commit, misalnya `Upload source code NioKamano`.
7. Klik **Commit changes**.

Jangan upload `api/config.local.php`, password database, file backup database produksi, atau data pribadi pengguna.

## Pemeriksaan sebelum demo

- [ ] Website dibuka melalui HTTPS.
- [ ] Koneksi database berhasil.
- [ ] Katalog dan detail mobil tampil.
- [ ] Akun pembeli demo dapat login.
- [ ] Pembeli dapat mengirim pengajuan pembelian.
- [ ] Riwayat pembelian menampilkan pengajuan.
- [ ] Admin demo dapat login dan memproses pengajuan.
- [ ] Status mobil dan laporan berubah sesuai transaksi.
- [ ] Akun demo tidak berisi data pelanggan asli.

## Batas pengujian

Paket ini disusun dari source ZIP terbaru yang diberikan. Pemeriksaan statis dapat dilakukan pada file PHP/JavaScript, tetapi keberhasilan login dan transaksi tetap bergantung pada struktur database, konfigurasi hosting, serta data mobil yang tersedia di server.
