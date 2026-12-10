/* =========================================================
   NIOKAMANO STORE — LAYER DATA TANPA DATABASE (localStorage)
   =========================================================
   Menggantikan backend PHP/MySQL (api/*.php) agar seluruh fitur
   — login, katalog, pengajuan pembelian (Beli Mobil), riwayat,
   dashboard admin, dan laporan — berjalan sepenuhnya di frontend
   dan tetap aktif saat website dibuka melalui GitHub Pages.

   Kunci localStorage:
   - niokamano_users          : daftar akun (termasuk akun demo)
   - niokamano_session        : sesi login yang sedang aktif
   - niokamano_cars           : data mobil (seed dari cars-data.js)
   - niokamano_transactions   : transaksi/pengajuan pembelian
   - niokamano_submissions    : pengajuan jual mobil dari pengunjung
   - niokamano_seed_version   : penanda versi seed

   Data transaksi TIDAK dihapus saat logout atau refresh; hanya
   sesi login yang dibersihkan. Perubahan antar-tab disinkronkan
   lewat event "storage" + listener NK.subscribe().
   ========================================================= */

(function () {
    "use strict";

    /* ================= KUNCI & KONSTANTA ================= */

    var KEYS = {
        users: "niokamano_users",
        session: "niokamano_session",
        cars: "niokamano_cars",
        transactions: "niokamano_transactions",
        submissions: "niokamano_submissions",
        seedVersion: "niokamano_seed_version"
    };

    var SEED_VERSION = "1";

    // Status transaksi (B.4): tampilan sesuai permintaan.
    var STATUS_LABELS = {
        menunggu: "Menunggu Konfirmasi",
        dikonfirmasi: "Dikonfirmasi",
        ditolak: "Ditolak",
        selesai: "Selesai"
    };

    // Pilihan metode pembayaran simulasi (E).
    var PAYMENT_METHODS = [
        "Transfer Bank",
        "Virtual Account",
        "QRIS",
        "Tunai di Tempat (COD)"
    ];

    // Akun demo (sesuai README & database-demo-accounts.sql).
    // Password di-hash SHA-256: NioDemo2026! dan AdminDemo2026!
    var SEED_USERS = [
        {
            id: 1,
            nama: "Demo Pembeli",
            email: "demo@niokamano.test",
            password_hash: "27fb3f12813523a5d3afa9fb4d52caa479eda26562d3b683fd6f0e6220174ffe",
            algo: "sha256",
            role: "user"
        },
        {
            id: 2,
            nama: "Demo Admin",
            email: "admin-demo@niokamano.test",
            password_hash: "5c5ca44169a9b3b64480c8635dca583ef4fe16454b35472685c1b7d44bc75ef9",
            algo: "sha256",
            role: "admin"
        }
    ];

    /* ================= UTIL DASAR ================= */

    // Fallback memori bila localStorage tidak dapat dipakai,
    // agar halaman tidak crash (data hanya tidak persisten).
    var mem = {};

    function readJSON(key, fallback) {
        try {
            var raw = localStorage.getItem(key);
            return raw ? JSON.parse(raw) : fallback;
        } catch (e) {
            return mem[key] !== undefined ? mem[key] : fallback;
        }
    }

    function writeJSON(key, value) {
        mem[key] = value;
        try {
            localStorage.setItem(key, JSON.stringify(value));
        } catch (e) {
            /* localStorage penuh/blokir: lanjut dengan memori */
        }
    }

    function nextId(rows) {
        var max = 0;
        rows.forEach(function (r) { max = Math.max(max, Number(r.id) || 0); });
        return max + 1;
    }

    function sekarangISO() {
        return new Date().toISOString();
    }

    /* ================= EVENT SINKRONISASI ================= */

    var listeners = [];

    function subscribe(fn) {
        listeners.push(fn);
        return function batal() {
            listeners = listeners.filter(function (f) { return f !== fn; });
        };
    }

    function notify(info) {
        listeners.forEach(function (fn) {
            try { fn(info || {}); } catch (e) { console.error(e); }
        });
    }

    // Perubahan dari tab lain (mis. admin mengubah status) langsung
    // memicu render ulang pada tab yang terbuka.
    window.addEventListener("storage", function (event) {
        if (event.key && event.key.indexOf("niokamano_") === 0) {
            notify({ storage: true, key: event.key });
        }
    });

    /* ================= SEED AWAL ================= */

    function seed() {
        if (readJSON(KEYS.seedVersion, null) === SEED_VERSION) return;
        if (!readJSON(KEYS.users, null)) {
            writeJSON(KEYS.users, SEED_USERS);
        }
        if (!readJSON(KEYS.cars, null)) {
            writeJSON(KEYS.cars, typeof SEED_CARS !== "undefined" ? SEED_CARS.slice() : []);
        }
        if (!readJSON(KEYS.transactions, null)) {
            writeJSON(KEYS.transactions, []);
        }
        if (!readJSON(KEYS.submissions, null)) {
            writeJSON(KEYS.submissions, []);
        }
        writeJSON(KEYS.seedVersion, SEED_VERSION);
    }

    seed();

    /* ================= HASH PASSWORD (DEMO) ================= */

    // Demo frontend: SHA-256 bila tersedia (HTTPS/localhost), jika tidak
    // pakai hash sederhana. Bukan pengganti password_hash() untuk produksi.
    function hashPassword(password, algo) {
        algo = algo || ((window.crypto && window.crypto.subtle) ? "sha256" : "fallback");
        if (algo === "sha256") {
            return window.crypto.subtle
                .digest("SHA-256", new TextEncoder().encode(String(password)))
                .then(function (buf) {
                    return Array.prototype.map.call(new Uint8Array(buf), function (b) {
                        return b.toString(16).padStart(2, "0");
                    }).join("");
                });
        }
        return Promise.resolve(hashFallback(String(password)));
    }

    function hashFallback(text) {
        var h1 = 0xdeadbeef, h2 = 0x41c6ce6e;
        for (var i = 0; i < text.length; i++) {
            var ch = text.charCodeAt(i);
            h1 = Math.imul(h1 ^ ch, 2654435761);
            h2 = Math.imul(h2 ^ ch, 1597334677);
        }
        h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
        h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
        return "fb_" + (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16);
    }

    /* ================= AUTENTIKASI ================= */

    function getSession() {
        return readJSON(KEYS.session, null);
    }

    function login(email, password) {
        email = String(email || "").trim().toLowerCase();
        if (!email || !password) {
            return Promise.resolve({ success: false, message: "Email dan password wajib diisi." });
        }
        var users = readJSON(KEYS.users, []);
        var user = users.filter(function (u) { return u.email === email; })[0];
        if (!user) {
            // Pesan sama untuk email salah maupun password salah.
            return Promise.resolve({ success: false, message: "Email atau password salah." });
        }
        return hashPassword(password, user.algo).then(function (hash) {
            if (hash !== user.password_hash) {
                return { success: false, message: "Email atau password salah." };
            }
            var sesi = {
                id: user.id,
                nama: user.nama,
                email: user.email,
                role: user.role,
                login_at: sekarangISO()
            };
            writeJSON(KEYS.session, sesi);
            notify({ keys: ["session"] });
            return { success: true, message: "Login berhasil.", role: user.role, user: sesi };
        });
    }

    // Logout hanya menghapus sesi. Transaksi tetap tersimpan (F).
    function logout() {
        try { localStorage.removeItem(KEYS.session); } catch (e) { delete mem[KEYS.session]; }
        notify({ keys: ["session"] });
    }

    function register(nama, email, password) {
        nama = String(nama || "").trim();
        email = String(email || "").trim().toLowerCase();
        password = String(password || "");

        if (!nama || !email || !password) {
            return Promise.resolve({ success: false, message: "Semua kolom wajib diisi." });
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            return Promise.resolve({ success: false, message: "Format email tidak valid." });
        }
        if (password.length < 8) {
            return Promise.resolve({ success: false, message: "Password minimal 8 karakter." });
        }
        if (nama.length > 100 || email.length > 150) {
            return Promise.resolve({ success: false, message: "Isian terlalu panjang." });
        }

        var users = readJSON(KEYS.users, []);
        var sudahAda = users.some(function (u) { return u.email === email; });
        if (sudahAda) {
            return Promise.resolve({ success: false, message: "Email sudah terdaftar." });
        }

        // Pendaftar umum SELALU role "user" (F: admin tidak bisa dibuat dari sini).
        var algo = (window.crypto && window.crypto.subtle) ? "sha256" : "fallback";
        return hashPassword(password, algo).then(function (hash) {
            var user = {
                id: nextId(users),
                nama: nama,
                email: email,
                password_hash: hash,
                algo: algo,
                role: "user"
            };
            users.push(user);
            writeJSON(KEYS.users, users);
            notify({ keys: ["users"] });
            return { success: true, message: "Pendaftaran berhasil. Silakan login." };
        });
    }

    /* ================= DATA MOBIL ================= */

    function getCars() {
        return readJSON(KEYS.cars, (typeof SEED_CARS !== "undefined") ? SEED_CARS.slice() : []);
    }

    function simpanCars(cars) {
        writeJSON(KEYS.cars, cars);
        notify({ keys: ["cars"] });
    }

    function findCar(kunci) {
        var cars = getCars();
        for (var i = 0; i < cars.length; i++) {
            if (String(cars[i].slug) === String(kunci) || String(cars[i].id) === String(kunci)) {
                return cars[i];
            }
        }
        return null;
    }

    function setCarStatus(carId, status) {
        var cars = getCars();
        for (var i = 0; i < cars.length; i++) {
            if (String(cars[i].id) === String(carId)) {
                cars[i].status = status;
                simpanCars(cars);
                return true;
            }
        }
        return false;
    }

    /* ================= TRANSAKSI PEMBELIAN (Beli Mobil) ================= */

    function getTransactions() {
        return readJSON(KEYS.transactions, []);
    }

    function simpanTransactions(list) {
        writeJSON(KEYS.transactions, list);
        notify({ keys: ["transactions"] });
    }

    // Riwayat milik satu akun saja (F: transaksi setiap akun terpisah).
    function getTransactionsByEmail(email) {
        return getTransactions()
            .filter(function (t) { return t.buyer_email === email; })
            .sort(function (a, b) { return String(b.created_at).localeCompare(String(a.created_at)); });
    }

    // ID transaksi unik: TRX-YYYYMMDD-XXXX (diperiksa ulang terhadap data ada).
    function buatIdTransaksi(list) {
        var d = new Date();
        var ymd = d.getFullYear() +
            String(d.getMonth() + 1).padStart(2, "0") +
            String(d.getDate()).padStart(2, "0");
        var chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
        var id;
        do {
            var suf = "";
            for (var i = 0; i < 4; i++) {
                suf += chars.charAt(Math.floor(Math.random() * chars.length));
            }
            id = "TRX-" + ymd + "-" + suf;
        } while (list.some(function (t) { return t.id === id; }));
        return id;
    }

    function createTransaction(input) {
        var sesi = getSession();
        if (!sesi) {
            return { success: false, code: "login", message: "Silakan login terlebih dahulu." };
        }
        // Hanya akun User yang dapat membuat pengajuan (F). Admin dilarang.
        if (sesi.role !== "user") {
            return { success: false, code: "forbidden", message: "Fitur pengajuan pembelian hanya untuk akun pembeli." };
        }

        var car = findCar(input.carKey);
        if (!car) {
            return { success: false, message: "Mobil tidak ditemukan. Periksa tautan detail mobil." };
        }
        if (String(car.status).toLowerCase() !== "tersedia") {
            return { success: false, message: "Mobil sudah tidak tersedia." };
        }

        // Validasi sama dengan create-order.php lama.
        var digits = String(input.phone || "").replace(/\D+/g, "");
        var note = String(input.note || "").trim();
        if (digits.length < 9 || digits.length > 15) {
            return { success: false, message: "Nomor telepon tidak valid (9-15 digit angka). Contoh: 081234567890" };
        }
        if (note.length > 1000) {
            return { success: false, message: "Catatan maksimal 1000 karakter." };
        }
        if (!input.paymentMethod) {
            return { success: false, message: "Pilih metode pembayaran simulasi terlebih dahulu." };
        }
        if (PAYMENT_METHODS.indexOf(String(input.paymentMethod)) === -1) {
            return { success: false, message: "Metode pembayaran tidak dikenal." };
        }

        var list = getTransactions();
        var masihMenunggu = list.some(function (t) {
            return t.buyer_email === sesi.email &&
                String(t.car_id) === String(car.id) &&
                t.status === "menunggu";
        });
        if (masihMenunggu) {
            return { success: false, message: "Kamu masih memiliki pengajuan menunggu untuk mobil ini." };
        }

        var iso = sekarangISO();
        var trx = {
            // Field sesuai kebutuhan B:
            id: buatIdTransaksi(list),            // ID transaksi unik
            created_at: iso,                      // Tanggal dan waktu transaksi
            buyer_name: sesi.nama,                // Nama pembeli (dari akun, bukan input bebas)
            buyer_email: sesi.email,              // Email pembeli (dari akun)
            buyer_phone: digits,                  // Nomor telepon
            car_id: car.id,                       // ID mobil
            car_slug: car.slug,
            car_brand: car.brand,                 // Merek mobil
            car_model: car.model,                 // Model mobil
            car_price: Number(car.price),         // Harga mobil (dari data mobil, bukan input user)
            car_image: car.image || "",
            buyer_note: note,                     // Catatan pembelian
            status: "menunggu",                   // Status transaksi
            // Tambahan pendukung (simulasi pembayaran & pelacakan):
            payment_method: String(input.paymentMethod),
            payment_simulasi: true,
            updated_at: iso,
            updated_by: "sistem",
            confirmed_at: null
        };

        list.unshift(trx); // terbaru di atas, seperti ORDER BY created_at DESC
        simpanTransactions(list);

        return {
            success: true,
            message: "Pengajuan pembelian berhasil dikirim. Admin akan menghubungi kamu untuk konfirmasi.",
            transaction: trx
        };
    }

    // Ubah status transaksi (khusus admin). Efek samping mengikuti
    // perilaku admin-update-order.php lama: saat menjadi dikonfirmasi/
    // selesai, mobil berubah "terjual" dan pengajuan menunggu lain untuk
    // unit yang sama otomatis ditolak.
    function updateTransactionStatus(id, statusBaru) {
        var sesi = getSession();
        if (!sesi || sesi.role !== "admin") {
            return { success: false, message: "Hanya admin yang dapat mengubah status transaksi." };
        }
        if (!STATUS_LABELS[statusBaru]) {
            return { success: false, message: "Status transaksi tidak valid." };
        }

        var list = getTransactions();
        var trx = null;
        for (var i = 0; i < list.length; i++) {
            if (list[i].id === id) { trx = list[i]; break; }
        }
        if (!trx) {
            return { success: false, message: "Transaksi tidak ditemukan." };
        }
        if (trx.status === statusBaru) {
            return { success: false, message: "Status transaksi sudah " + STATUS_LABELS[statusBaru] + "." };
        }

        var iso = sekarangISO();
        trx.status = statusBaru;
        trx.updated_at = iso;
        trx.updated_by = sesi.email;

        var efek = { carTerjual: false, otomatisDitolak: [] };
        if (statusBaru === "dikonfirmasi" || statusBaru === "selesai") {
            if (!trx.confirmed_at) trx.confirmed_at = iso; // tanggal penjualan untuk laporan
            var cars = getCars();
            for (var j = 0; j < cars.length; j++) {
                if (String(cars[j].id) === String(trx.car_id) &&
                    String(cars[j].status).toLowerCase() === "tersedia") {
                    cars[j].status = "terjual";
                    writeJSON(KEYS.cars, cars);
                    efek.carTerjual = true;
                    break;
                }
            }
            list.forEach(function (t) {
                if (t.id !== trx.id &&
                    String(t.car_id) === String(trx.car_id) &&
                    t.status === "menunggu") {
                    t.status = "ditolak";
                    t.updated_at = iso;
                    t.updated_by = "sistem (unit terjual)";
                    efek.otomatisDitolak.push(t.id);
                }
            });
        }

        simpanTransactions(list);

        var pesan = "Status transaksi " + trx.id + " diubah menjadi " + STATUS_LABELS[statusBaru] + ".";
        if (efek.carTerjual) {
            pesan += " Status mobil menjadi terjual dan transaksi masuk ke laporan penjualan.";
        }
        if (efek.otomatisDitolak.length) {
            pesan += " Pengajuan menunggu lain untuk unit yang sama otomatis ditolak (" +
                efek.otomatisDitolak.join(", ") + ").";
        }

        return { success: true, message: pesan, effects: efek, transaction: trx };
    }

    /* ================= LAPORAN PENJUALAN (G) ================= */

    // Aturan laporan (jelas & konsisten):
    // - Penjualan = transaksi berstatus "dikonfirmasi" ATAU "selesai".
    // - Transaksi "menunggu" dan "ditolak" TIDAK dihitung sebagai penjualan.
    // - Tanggal penjualan = tanggal status berubah menjadi dikonfirmasi/selesai
    //   (field confirmed_at); jatuh tempo laporan dihitung dari tanggal tersebut.
    function getSalesTransactions() {
        return getTransactions().filter(function (t) {
            return t.status === "dikonfirmasi" || t.status === "selesai";
        });
    }

    function dalamPeriode(trx, bulan) {
        var tanggal = trx.confirmed_at || trx.created_at;
        var waktu = new Date(tanggal).getTime();
        if (!isFinite(waktu)) return false;
        var batas = Date.now() - bulan * 30 * 24 * 60 * 60 * 1000;
        return waktu >= batas;
    }

    function laporanTerbanyak(bulan) {
        bulan = bulan || 3;
        var grup = {};
        getSalesTransactions().filter(function (t) { return dalamPeriode(t, bulan); })
            .forEach(function (t) {
                var kunci = t.car_brand + " " + t.car_model;
                if (!grup[kunci]) {
                    grup[kunci] = { brand: t.car_brand, model: t.car_model, unit: 0, omzet: 0 };
                }
                grup[kunci].unit += 1;
                grup[kunci].omzet += Number(t.car_price) || 0;
            });
        return Object.keys(grup).map(function (k) { return grup[k]; })
            .sort(function (a, b) { return b.unit - a.unit || b.omzet - a.omzet; })
            .slice(0, 10);
    }

    function laporanMerek(bulan) {
        bulan = bulan || 12;
        var grup = {};
        getSalesTransactions().filter(function (t) { return dalamPeriode(t, bulan); })
            .forEach(function (t) {
                var kunci = t.car_brand;
                if (!grup[kunci]) {
                    grup[kunci] = { brand: t.car_brand, unit: 0, omzet: 0 };
                }
                grup[kunci].unit += 1;
                grup[kunci].omzet += Number(t.car_price) || 0;
            });
        return Object.keys(grup).map(function (k) { return grup[k]; })
            .sort(function (a, b) { return b.unit - a.unit || b.omzet - a.omzet; });
    }

    /* ================= PENGAJUAN JUAL MOBIL ================= */

    function getSubmissions() {
        return readJSON(KEYS.submissions, [])
            .sort(function (a, b) { return String(b.created_at).localeCompare(String(a.created_at)); });
    }

    function simpanSubmissions(list) {
        writeJSON(KEYS.submissions, list);
        notify({ keys: ["submissions"] });
    }

    function createSubmission(input) {
        // Validasi meniru submit-sell.php.
        var merekDiizinkan = ["Toyota", "Honda", "Mitsubishi", "Suzuki", "Daihatsu", "Lainnya"];
        var transmisiDiizinkan = ["Automatic", "Manual"];

        var merek = String(input.merek || "").trim();
        var model = String(input.model || "").trim();
        var tahun = String(input.tahun || "").trim();
        var transmisi = String(input.transmisi || "").trim();
        var kilometer = String(input.kilometer || "").trim();
        var nama = String(input.nama || "").trim();
        var telepon = String(input.telepon || "").replace(/[\s\-]/g, "");

        if (!merek || !model || !tahun || !transmisi || !kilometer || !nama || !telepon) {
            return { success: false, message: "Semua kolom wajib diisi." };
        }
        if (merekDiizinkan.indexOf(merek) === -1) {
            return { success: false, message: "Pilihan merek mobil tidak valid." };
        }
        if (transmisiDiizinkan.indexOf(transmisi) === -1) {
            return { success: false, message: "Pilihan transmisi tidak valid." };
        }
        if (!/^(20[0-9]{2}|Lama)$/.test(tahun)) {
            return { success: false, message: "Pilihan tahun kendaraan tidak valid." };
        }
        if (model.length < 2 || nama.length < 2) {
            return { success: false, message: "Nama dan model mobil minimal 2 karakter." };
        }
        if (!/^[0-9]+$/.test(kilometer) || Number(kilometer) > 1000000) {
            return { success: false, message: "Kilometer harus berupa angka yang wajar." };
        }
        if (!/^(\+62|62|0)8[0-9]{8,12}$/.test(telepon)) {
            return { success: false, message: "Nomor telepon tidak valid. Contoh: 081234567890" };
        }
        if (merek.length > 100 || model.length > 150 || tahun.length > 20 || transmisi.length > 30 || nama.length > 100) {
            return { success: false, message: "Ada isian yang terlalu panjang." };
        }

        var list = getSubmissions();
        var row = {
            id: nextId(list),
            brand: merek,
            model: model,
            year_label: tahun,
            transmission: transmisi,
            mileage: Number(kilometer),
            seller_name: nama,
            phone: telepon,
            status: "menunggu",
            created_at: sekarangISO()
        };
        list.unshift(row);
        simpanSubmissions(list);
        return { success: true, message: "Data berhasil dikirim. Tim kami akan segera menghubungi Anda.", submission: row };
    }

    // Terima/tolak pengajuan jual (admin). Diterima => mobil masuk katalog,
    // meniru admin-update-submission.php.
    function updateSubmissionStatus(id, statusBaru, extra) {
        var sesi = getSession();
        if (!sesi || sesi.role !== "admin") {
            return { success: false, message: "Hanya admin yang dapat memproses pengajuan." };
        }
        if (statusBaru !== "diterima" && statusBaru !== "ditolak") {
            return { success: false, message: "Data pengajuan tidak valid." };
        }

        var list = getSubmissions();
        var row = null;
        for (var i = 0; i < list.length; i++) {
            if (String(list[i].id) === String(id)) { row = list[i]; break; }
        }
        if (!row) {
            return { success: false, message: "Pengajuan tidak ditemukan." };
        }
        if (row.status !== "menunggu") {
            return { success: false, message: "Pengajuan ini sudah pernah diproses." };
        }

        if (statusBaru === "ditolak") {
            row.status = "ditolak";
            row.updated_at = sekarangISO();
            simpanSubmissions(list);
            return { success: true, message: "Pengajuan berhasil ditolak." };
        }

        // Validasi kelengkapan data mobil (dari prompt admin).
        var harga = Number(String((extra && extra.harga) || "").replace(/[^0-9]/g, ""));
        var lokasi = String((extra && extra.lokasi) || "").trim();
        var tahun = String((extra && extra.tahun) || row.year_label).trim();
        var deskripsi = String((extra && extra.deskripsi) || "").trim();

        if (!harga || harga < 1 || harga > 999999999999) {
            return { success: false, message: "Harga wajib berupa angka rupiah lebih dari nol." };
        }
        if (lokasi === "" || lokasi.length > 150) {
            return { success: false, message: "Lokasi wajib diisi dan maksimal 150 karakter." };
        }
        if (!/^[0-9]{4}$/.test(tahun) || Number(tahun) < 1950 || Number(tahun) > new Date().getFullYear() + 1) {
            return { success: false, message: "Tahun mobil harus berupa tahun yang valid (contoh 2021)." };
        }
        if (deskripsi.length > 5000) {
            return { success: false, message: "Deskripsi maksimal 5000 karakter." };
        }

        var slugDasar = (row.brand + "-" + row.model + "-" + row.id).toLowerCase();
        var slug = slugDasar.replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

        var cars = getCars();
        var car = {
            id: nextId(cars),
            slug: slug,
            brand: row.brand,
            model: row.model,
            car_type: "",
            transmission: row.transmission,
            price: harga,
            year: Number(tahun),
            mileage: Number(row.mileage),
            image: "Picture/sampulBackground.png",
            location: lokasi,
            status: "tersedia",
            description: deskripsi !== "" ? deskripsi : "Mobil ditambahkan melalui pengajuan penjual NioKamano."
        };
        cars.push(car);
        writeJSON(KEYS.cars, cars);

        row.status = "diterima";
        row.car_id = car.id;
        row.updated_at = sekarangISO();
        simpanSubmissions(list);
        notify({ keys: ["cars"] });

        return { success: true, message: "Pengajuan diterima dan mobil berhasil ditambahkan ke katalog.", car_id: car.id };
    }

    /* ================= PELAPARAN STATUS LOGIN NAVBAR ================= */

    // Digunakan script.js untuk mengganti tombol Masuk/Keluar.
    function applyNavbarAuth() {
        var authLink = document.getElementById("authLink");
        if (!authLink) return;

        var sesi = getSession();
        if (!sesi) {
            authLink.textContent = authLink.dataset.defaultText || "Masuk";
            authLink.href = "login.html";
            return;
        }

        authLink.textContent = "Keluar (" + sesi.nama.split(" ")[0] + ")";
        authLink.href = "#";
        authLink.onclick = function (event) {
            event.preventDefault();
            logout();
            window.location.href = "index.html";
        };

        if (sesi.role === "admin") {
            var menu = document.querySelector(".nav-menu");
            if (menu && !menu.querySelector('a[href="admin.html"]')) {
                var tautan = document.createElement("a");
                tautan.href = "admin.html";
                tautan.textContent = "Dashboard";
                menu.appendChild(tautan);
            }
        }
    }

    /* ================= EKSPOR ================= */

    window.NK = {
        KEYS: KEYS,
        STATUS_LABELS: STATUS_LABELS,
        PAYMENT_METHODS: PAYMENT_METHODS,
        subscribe: subscribe,
        // auth
        getSession: getSession,
        login: login,
        logout: logout,
        register: register,
        applyNavbarAuth: applyNavbarAuth,
        // mobil
        getCars: getCars,
        findCar: findCar,
        setCarStatus: setCarStatus,
        // transaksi
        getTransactions: getTransactions,
        getTransactionsByEmail: getTransactionsByEmail,
        createTransaction: createTransaction,
        updateTransactionStatus: updateTransactionStatus,
        // laporan
        getSalesTransactions: getSalesTransactions,
        laporanTerbanyak: laporanTerbanyak,
        laporanMerek: laporanMerek,
        // jual mobil
        getSubmissions: getSubmissions,
        createSubmission: createSubmission,
        updateSubmissionStatus: updateSubmissionStatus,
        // util
        formatRupiah: function (nilai) {
            return new Intl.NumberFormat("id-ID", {
                style: "currency",
                currency: "IDR",
                maximumFractionDigits: 0
            }).format(Number(nilai) || 0);
        },
        formatTanggal: function (iso) {
            var d = new Date(iso);
            if (isNaN(d.getTime())) return String(iso || "-");
            return d.toLocaleString("id-ID", {
                day: "numeric", month: "short", year: "numeric",
                hour: "2-digit", minute: "2-digit"
            });
        },
        resetDemoData: function () {
            Object.keys(KEYS).forEach(function (k) {
                try { localStorage.removeItem(KEYS[k]); } catch (e) {}
            });
            seed();
            notify({ keys: ["reset"] });
        }
    };
})();
