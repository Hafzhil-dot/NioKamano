# NioKamano AUTOMOTIVE — GitHub Pages Demo

## Dua aktor
Versi GitHub Pages menyediakan dua aktor saja: **Admin** dan **User**.

| Aktor | Email | Password |
|---|---|---|
| Admin | `admin-demo@niokamano.test` | `AdminDemo2026!` |
| User | `demo@niokamano.test` | `NioDemo2026!` |

Buka `login.html`, lalu klik **Coba akun** pada aktor yang ingin diuji. Tombol akan mengisi formulir, lalu tekan **Masuk**.

## Mode GitHub Pages tanpa backend
Pada domain `*.github.io`, login demo disimulasikan di browser menggunakan `localStorage`. Admin diarahkan ke dashboard yang menampilkan contoh pengajuan, pesanan, dan laporan simulasi. User diarahkan ke beranda. Dashboard admin dibatasi agar hanya akun demo Admin yang dapat membukanya. Ini simulasi frontend untuk presentasi/tugas, bukan autentikasi aman dan bukan penyimpanan transaksi nyata.

## Backend hosting
Pada hosting PHP seperti InfinityFree, login tetap menggunakan `api/login.php`, dan dashboard mengambil data melalui API/database. GitHub Pages tidak menjalankan PHP atau MySQL.

## Gambar mobil
Gambar kendaraan dipetakan dari folder `Picture/` pada frontend. Pastikan folder tersebut tetap berada di root project dan ikut diunggah ke GitHub Pages.

## Laporan
Data laporan simulasi pada GitHub Pages ditandai **MODE DEMO**. Data tersebut bukan transaksi sungguhan.
\nPada GitHub Pages, katalog menggunakan delapan data mobil simulasi yang didefinisikan di `cars.js`, dan foto dipanggil langsung dari folder `Picture/`. Di hosting PHP, katalog tetap mengambil data dari API database.\n