# NioKamano AUTOMOTIVE

Website jual beli mobil. Repository ini menyimpan source code lengkap frontend (HTML/CSS/JavaScript) dan aset gambar. **Seluruh fitur kini berjalan tanpa backend PHP dan tanpa database** — data disimpan di `localStorage` browser, sehingga website aktif penuh saat dibuka melalui **GitHub Pages**.

## Fitur yang tersedia pada source

- Beranda, katalog mobil, pencarian/filter, sort, dan detail kendaraan.
- Pendaftaran dan login pengguna (akun demo tersedia).
- Pengajuan pembelian mobil (Beli Mobil) oleh pengguna yang login.
- Simulasi pemilihan metode pembayaran (tanpa payment gateway, tanpa data kartu).
- Riwayat pembelian pengguna (per akun, tetap tersimpan setelah refresh/logout).
- Dashboard admin: daftar & detail transaksi, identitas pembeli, ubah status transaksi.
- Laporan penjualan yang dihitung dari transaksi.
- Pengajuan penjualan mobil (Jual Mobil) dan pemrosesannya di dashboard admin.
- FAQ dan halaman informasi.

## Cara kerja tanpa database

Data tidak lagi diambil dari `api/*.php`. Semua data disimpan pada kunci `localStorage` berikut (dibuat otomatis oleh `store.js` pada kunjungan pertama):

| Kunci localStorage | Isi |
|---|---|
| `niokamano_users` | Daftar akun (termasuk dua akun demo) |
| `niokamano_session` | Sesi login yang sedang aktif |
| `niokamano_cars` | Data mobil (seed dari `cars-data.js`) |
| `niokamano_transactions` | Transaksi/pengajuan pembelian (Beli Mobil) |
| `niokamano_submissions` | Pengajuan penjualan mobil (Jual Mobil) |
| `niokamano_seed_version` | Penanda versi seed |

Karakteristik penting:

- **Persisten.** Transaksi tidak hilang saat halaman di-refresh, saat logout, atau saat menutup browser. Logout hanya menghapus `niokamano_session`.
- **Terpisah per akun.** Setiap transaksi menyimpan email pembeli; halaman Riwayat Pembelian hanya menampilkan transaksi milik akun yang sedang login.
- **Sinkron antar-tab.** Dalam satu browser, halaman yang terbuka di tab lain langsung memperbarui tampilannya saat ada perubahan data (event `storage`), misalnya riwayat terbuka di satu tab lalu pengajuan baru dibuat di tab lain. Karena sesi login juga tersimpan di localStorage (satu sesi per browser), demo dengan admin dan pembeli dilakukan bergantian di browser yang sama; status terbaru selalu tampil pada halaman Riwayat Pembelian begitu user login kembali.
- **Reset demo.** Untuk mengembalikan data awal, jalankan `NK.resetDemoData()` pada console browser (atau hapus kunci `niokamano_*` di localStorage).

File `api/*.php` dipertahankan di repository sebagai referensi mode hosting lama, tetapi **tidak lagi dipanggil oleh frontend mana pun**.

## Struktur proyek

```text
NioKamano-GitHub/
├── api/                    # Backend PHP lama (tidak dipakai frontend; hanya referensi)
├── Picture/                # Aset gambar mobil dan banner
├── cars-data.js            # Seed data mobil demo (pengganti tabel `cars`)
├── store.js                # Layer data localStorage: auth, transaksi, mobil, laporan
├── index.html
├── mobil.html              # Katalog (Beli Mobil)
├── detail-mobil.html       # Detail mobil + formulir pembelian + simulasi pembayaran
├── jual-mobil.html         # Formulir pengajuan penjualan
├── login.html / daftar.html
├── admin.html              # Dashboard admin + laporan penjualan
├── riwayat-pembelian.html  # Riwayat transaksi per akun user
├── faq.html
├── cars.js / script.js / style.css
└── database-demo-accounts.sql  # Referensi akun demo (mode database lama)
```

## Alur Beli Mobil

1. User login (akun demo atau akun hasil pendaftaran).
2. User membuka katalog (`mobil.html`) dan memilih mobil.
3. Halaman detail mobil menampilkan spesifikasi, harga, dan status.
4. User menekan tombol **Beli Mobil** (wajib login; admin tidak dapat mengajukan pembelian).
5. Formulir pembelian terbuka: nomor WhatsApp, metode pembayaran simulasi, dan catatan opsional.
6. Sistem memvalidasi input: nomor telepon 9–15 digit, catatan maksimal 1000 karakter, metode pembayaran wajib dipilih, mobil harus tersedia, dan satu akun tidak boleh memiliki dua pengajuan "menunggu" untuk mobil yang sama.
7. Setelah **Kirim Pengajuan Pembelian**, transaksi disimpan ke `localStorage` dan muncul notifikasi berhasil berisi nomor transaksi.
8. Transaksi dapat dipantau di halaman **Riwayat Pembelian**.

### Data transaksi

Setiap transaksi menyimpan: ID unik (`TRX-YYYYMMDD-XXXX`, diperiksa terhadap duplikat), tanggal & waktu, nama pembeli, email pembeli, nomor telepon, ID mobil, merek, model, harga mobil (diambil dari data mobil, bukan input user), catatan pembelian, metode pembayaran (simulasi), dan status.

Status transaksi:

| Status internal | Label |
|---|---|
| `menunggu` | Menunggu Konfirmasi |
| `dikonfirmasi` | Dikonfirmasi |
| `ditolak` | Ditolak |
| `selesai` | Selesai |

### Simulasi pembayaran

Pilihan metode (Transfer Bank, Virtual Account, QRIS, Tunai di Tempat/COD) hanya **simulasi**: tidak ada payment gateway, tidak ada data kartu kredit, dan tidak memproses uang sungguhan. Pilihan disimpan bersama transaksi di localStorage dan ditampilkan pada detail transaksi.

## Dashboard Admin

Hanya akun dengan role `admin` yang dapat membuka `admin.html`. Admin dapat:

- Melihat daftar transaksi pembelian seluruh user (tanggal, pembeli + email, kontak, mobil, harga, catatan, status).
- Melihat detail transaksi melalui modal (identitas pembeli lengkap, informasi mobil, harga, catatan, metode pembayaran).
- Mengubah status transaksi (keempat status) dan menyimpannya ke localStorage. Konfirmasi mengubah status mobil menjadi *terjual*; pengajuan "menunggu" lain untuk unit yang sama otomatis ditolak.
- Memproses pengajuan penjualan mobil; pengajuan yang diterima otomatis ditambahkan ke katalog.

## Laporan Penjualan (aturan yang jelas)

- Sumber data: transaksi pembelian di localStorage.
- **Penjualan** = transaksi berstatus **Dikonfirmasi** atau **Selesai**.
- Transaksi **Menunggu Konfirmasi** dan **Ditolak** tidak dihitung sebagai penjualan.
- Tanggal penjualan = tanggal status berubah menjadi Dikonfirmasi/Selesai (`confirmed_at`).
- Laporan tersedia: Mobil Terlaris (3 bulan terakhir) dan Merek Terlaris (1 tahun terakhir), masing-masing dengan jumlah unit dan omzet.
- Laporan Marketing dan Reward memerlukan tabel `marketing`, `presensi`, dan `reviews` dari database; pada mode tanpa database keduanya ditandai tidak tersedia (tidak diisi data palsu).

## Akun demo

Akun demo dibuat otomatis oleh `store.js` (pembuatannya sebelumnya melalui `database-demo-accounts.sql` untuk mode database):

| Peran | Email | Password |
|---|---|---|
| Pembeli | `demo@niokamano.test` | `NioDemo2026!` |
| Admin | `admin-demo@niokamano.test` | `AdminDemo2026!` |

Password disimpan sebagai hash SHA-256 di localStorage. Pendaftaran akun baru selalu menghasilkan role `user`; akun admin tidak dapat dibuat dari halaman pendaftaran.

> **Keamanan:** ini adalah akun demo untuk presentasi/pengujian. Jangan gunakan password demo untuk akun produksi.

## Data mobil demo

Karena ZIP sumber tidak menyertakan dump tabel `cars`, delapan mobil pada `cars-data.js` adalah **data demo** (merek/model mengikuti file foto di `Picture/`; harga, tahun, kilometer, dan deskripsi adalah contoh yang masuk akal). Ubah langsung di `cars-data.js` untuk memakai data lain, atau edit objeknya lalu reset localStorage.

## Menjalankan di GitHub Pages

1. Push seluruh isi folder ini ke repository GitHub (folder root, tanpa folder pembungkus).
2. Aktifkan **Settings → Pages → Deploy from branch** (branch `main`, folder root).
3. Buka URL GitHub Pages. Tidak perlu konfigurasi server apa pun; file `.nojekyll` sudah ada.
4. Uji alur: login demo → katalog → detail → Beli Mobil → riwayat → logout → login admin → dashboard → ubah status → cek riwayat kembali sebagai user.

Menjalankan secara lokal juga bisa tanpa server: buka `index.html` langsung, atau gunakan `python3 -m http.server` lalu akses `http://localhost:8000`.
