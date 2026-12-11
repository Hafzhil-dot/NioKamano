/* =========================================================
   STATIC-API.JS  -  MODE DEMO (tanpa PHP / MySQL)
   ---------------------------------------------------------
   File ini meniru seluruh API di folder /api agar aplikasi
   dapat berjalan di GitHub Pages (https://USER.github.io/REPO/)
   atau dibuka langsung dari file (file://).

   - Aktif otomatis di: *.github.io, file://, atau ?demo=1
   - TIDAK aktif di http://localhost (XAMPP): di sana aplikasi
     memakai PHP + MySQL yang asli.
   - Data awal mengikuti isi database/niokamano_db.sql.
   - Perubahan (daftar, pesanan, pengajuan) disimpan di
     localStorage browser pengunjung, bukan di server.

   Akun demo:
     Admin : admin-demo@niokamano.test / AdminDemo2026!
     User  : demo@niokamano.test       / NioDemo2026!
========================================================= */
(function () {
    "use strict";

    var host = location.hostname;
    var params = new URLSearchParams(location.search);
    var forced = false;
    try {
        if (params.get("demo") === "1") sessionStorage.setItem("niokamano_force_demo", "1");
        forced = sessionStorage.getItem("niokamano_force_demo") === "1";
    } catch (e) { /* abaikan */ }

    var DEMO = /\.github\.io$/i.test(host) || location.protocol === "file:" || forced;
    if (!DEMO || !window.fetch) return;

    window.NIOKAMANO_DEMO = true;

    /* ---------------------------------------------------------
       PENYIMPANAN (localStorage, dengan cadangan di memori)
    --------------------------------------------------------- */
    var STATE_KEY = "niokamano_demo_state_v2";
    var SESSION_KEY = "niokamano_demo_session_v2";
    var memory = {};

    function storeGet(key) {
        try { return localStorage.getItem(key); } catch (e) { return memory[key] || null; }
    }
    function storeSet(key, value) {
        try { localStorage.setItem(key, value); } catch (e) { memory[key] = value; }
    }
    function storeDel(key) {
        try { localStorage.removeItem(key); } catch (e) { delete memory[key]; }
    }

    if (params.get("reset-demo") === "1") {
        storeDel(STATE_KEY);
        storeDel(SESSION_KEY);
    }

    function freshState() {
        return {
            v: 2,
            users: [],          // akun yang mendaftar di mode demo
            submissions: [],    // pengajuan jual mobil baru
            statusSub: {},      // id pengajuan seed -> status baru
            orders: [],         // pesanan pembelian baru
            statusOrder: {},    // id pesanan seed -> status baru
            carStatus: {},      // id mobil -> status baru
            newCars: [],        // mobil dari pengajuan yang diterima
            extraSales: []      // transaksi baru dari konfirmasi pembelian
        };
    }

    function loadState() {
        try {
            var s = JSON.parse(storeGet(STATE_KEY) || "null");
            if (s && s.v === 2) return s;
        } catch (e) { /* abaikan */ }
        return freshState();
    }
    function saveState(s) { storeSet(STATE_KEY, JSON.stringify(s)); }

    /* ---------------------------------------------------------
       TANGGAL
    --------------------------------------------------------- */
    function pad(n) { return (n < 10 ? "0" : "") + n; }
    function ymd(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
    function ymdhms(d) { return ymd(d) + " " + pad(d.getHours()) + ":" + pad(d.getMinutes()) + ":" + pad(d.getSeconds()); }
    function daysAgo(n) { var d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - n); return d; }
    function monthsAgo(n) { var d = new Date(); d.setHours(0, 0, 0, 0); d.setMonth(d.getMonth() - n); return d; }
    function stamp(n, hhmm) { return ymd(daysAgo(n)) + " " + hhmm + ":00"; }

    /* ---------------------------------------------------------
       DATA AWAL (sesuai database/niokamano_db.sql)
    --------------------------------------------------------- */
    var SEED_USERS = [
        { id: 1, nama: "Demo Admin",   email: "admin-demo@niokamano.test", password: "AdminDemo2026!", role: "admin" },
        { id: 2, nama: "Demo Pembeli", email: "demo@niokamano.test",       password: "NioDemo2026!",   role: "user" }
    ];

    function car(id, slug, brand, model, type, year, trans, km, price, img, status) {
        return {
            id: id, slug: slug, brand: brand, model: model, car_type: type, year: year,
            transmission: trans, mileage: km, price: price + ".00",
            location: "Tangerang Selatan", image: img,
            description: brand + " " + model + " tahun " + year + ".",
            status: status || "tersedia", created_at: "2026-12-03 13:36:35"
        };
    }

    var SEED_CARS = [
        car(1, "avanza",   "Toyota",     "Avanza 1.5 G",  "MPV",       2022, "Automatic", 45000, "220000000", "Picture/ToyotaAvanza1.5G.jpg"),
        car(2, "brio",     "Honda",      "Brio Satya E",   "Hatchback", 2023, "Manual",    30000, "175000000", "Picture/HondaBrioSatyaE.jpg"),
        car(3, "xpander",  "Mitsubishi", "Xpander",   "MPV",       2022, "Automatic", 40000, "245000000", "Picture/MitsubishiXpander.jpg"),
        car(4, "hrv",      "Honda",      "HR-V SE",        "SUV",       2022, "CVT",       35000, "295000000", "Picture/HondaHR-vSE.jpg"),
        car(5, "fortuner", "Toyota",     "Fortuner 2.4",  "SUV",       2021, "Automatic", 52000, "420000000", "Picture/ToyotaFortuner2.4.jpg"),
        car(6, "xl7",      "Suzuki",     "XL7 Alpha",     "MPV",       2022, "Automatic", 38000, "215000000", "Picture/SuzukiXL7Alpha.jpg"),
        car(7, "terios",   "Daihatsu",   "Terios R",    "SUV",       2021, "Manual",    48000, "195000000", "Picture/DaihatsuTeriosR.jpg"),
        car(8, "civic",    "Honda",      "Civic Turbo",    "Sedan",     2021, "CVT",       32000, "380000000", "Picture/HondaCivicTurbo.jpg")
    ];

    var SEED_SUBMISSIONS = [
        { id: 1, brand: "Toyota", model: "Camry", year_label: "2021", transmission: "Automatic", mileage: 50000,
          seller_name: "Niko Putra", phone: "081234540102", status: "menunggu", created_at: "2026-12-04 03:30:35" },
        { id: 2, brand: "Mitsubishi", model: "Pajero", year_label: "2021", transmission: "Automatic", mileage: 6992,
          seller_name: "Niko Putra", phone: "081543225677", status: "menunggu", created_at: "2026-12-04 03:34:09" }
    ];

    var SEED_ORDERS = [
        { id: 1, user_id: 2, car_id: 4, buyer_name: "Demo Pembeli", buyer_phone: "081234567890",
          buyer_note: "Tertarik untuk melihat unit pada akhir pekan.", car_price: "295000000.00",
          status: "menunggu", ago: 1, time: "10:15" }
    ];

    var SEED_MARKETING = [
        { id: 1, nama: "Rina Putri",   telepon: "081111111111", status: "aktif" },
        { id: 2, nama: "Budi Santoso", telepon: "082222222222", status: "aktif" },
        { id: 3, nama: "Dewi Lestari", telepon: "083333333333", status: "aktif" }
    ];

    // [marketing_id, brand, model, harga, customer, hari yang lalu]
    var SEED_SALES = [
        [1, "Toyota",     "Avanza 1.5 G", 220000000, "Andi",   10],
        [1, "Toyota",     "Avanza 1.5 G", 218000000, "Sari",   25],
        [1, "Honda",      "Brio Satya E", 175000000, "Joko",   40],
        [2, "Mitsubishi", "Xpander",      245000000, "Maya",   15],
        [2, "Toyota",     "Fortuner 2.4", 420000000, "Hendra", 60],
        [2, "Toyota",     "Avanza 1.5 G", 221000000, "Lina",   80],
        [3, "Honda",      "HR-V SE",      295000000, "Tono",   20],
        [3, "Suzuki",     "XL7 Alpha",    215000000, "Eka",   120],
        [1, "Daihatsu",   "Terios R",     195000000, "Fajar", 200],
        [2, "Honda",      "Brio Satya E", 176000000, "Gita",  250],
        [3, "Toyota",     "Avanza 1.5 G", 219000000, "Hari",  300],
        [1, "Honda",      "Civic Turbo",  380000000, "Indra", 500]
    ];

    var SEED_REVIEWS = [
        [1, "Andi", 5, "Ramah dan cepat"],
        [1, "Sari", 4, "Bagus"],
        [2, "Maya", 5, "Sangat membantu"],
        [2, "Hendra", 3, "Cukup"],
        [3, "Tono", 4, "Profesional"]
    ];

    // Presensi 30 hari terakhir: semua hadir, kecuali beberapa hari.
    function presensiRows() {
        var rows = [];
        for (var m = 1; m <= 3; m++) {
            for (var d = 0; d < 30; d++) {
                var status = "hadir";
                if (m === 2 && (d === 3 || d === 9)) status = "alpa";
                if (m === 3 && d === 5) status = "izin";
                rows.push({ marketing_id: m, tanggal: ymd(daysAgo(d)), status: status });
            }
        }
        return rows;
    }

    /* ---------------------------------------------------------
       UTILITAS
    --------------------------------------------------------- */
    function reply(status, obj) {
        return new Response(JSON.stringify(obj), {
            status: status,
            headers: { "Content-Type": "application/json; charset=UTF-8" }
        });
    }

    function getField(body, name) {
        if (!body) return "";
        if (typeof FormData !== "undefined" && body instanceof FormData) {
            var v = body.get(name);
            return v === null || v === undefined ? "" : String(v);
        }
        if (typeof URLSearchParams !== "undefined" && body instanceof URLSearchParams) {
            return body.get(name) || "";
        }
        return "";
    }

    function digits(s) { return String(s).replace(/\D+/g, ""); }

    function sha256(text) {
        if (window.crypto && crypto.subtle && window.TextEncoder) {
            return crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)).then(function (buf) {
                return "s256:" + Array.prototype.map.call(new Uint8Array(buf), function (b) {
                    return ("0" + b.toString(16)).slice(-2);
                }).join("");
            });
        }
        var h = 2166136261;
        for (var i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619); }
        return Promise.resolve("fnv:" + (h >>> 0).toString(16));
    }

    function round(x, d) { var f = Math.pow(10, d); return Math.round((x + Number.EPSILON) * f) / f; }

    function getSession() {
        try { return JSON.parse(storeGet(SESSION_KEY) || "null"); } catch (e) { return null; }
    }

    function needLogin() {
        return getSession() ? null : reply(401, { success: false, message: "Silakan login terlebih dahulu." });
    }
    function needAdmin() {
        var denied = needLogin();
        if (denied) return denied;
        return getSession().role === "admin" ? null : reply(403, { success: false, message: "Akses ditolak." });
    }
    function needPost(method) {
        return method === "POST" ? null : reply(405, { success: false, message: "Metode tidak diizinkan." });
    }

    /* ---------------------------------------------------------
       DATA GABUNGAN (seed + perubahan di localStorage)
    --------------------------------------------------------- */
    function allCars(state) {
        var list = SEED_CARS.concat(state.newCars).map(function (c) {
            var copy = Object.assign({}, c);
            if (state.carStatus[c.id]) copy.status = state.carStatus[c.id];
            return copy;
        });
        list.sort(function (a, b) { return b.id - a.id; });
        return list;
    }

    function allSubmissions(state) {
        var list = SEED_SUBMISSIONS.map(function (s) {
            var copy = Object.assign({}, s);
            if (state.statusSub[s.id]) copy.status = state.statusSub[s.id];
            return copy;
        }).concat(state.submissions);
        list.sort(function (a, b) { return a.created_at < b.created_at ? 1 : -1; });
        return list;
    }

    function allOrders(state) {
        var list = SEED_ORDERS.map(function (o) {
            var copy = Object.assign({}, o, { created_at: stamp(o.ago, o.time) });
            delete copy.ago; delete copy.time;
            if (state.statusOrder[o.id]) copy.status = state.statusOrder[o.id];
            return copy;
        }).concat(state.orders);
        list.sort(function (a, b) { return a.created_at < b.created_at ? 1 : -1; });
        return list;
    }

    function allSales(state) {
        var list = SEED_SALES.map(function (s, i) {
            return { id: i + 1, marketing_id: s[0], brand: s[1], model: s[2], harga: s[3],
                     customer_nama: s[4], tanggal_jual: ymd(daysAgo(s[5])) };
        });
        return list.concat(state.extraSales);
    }

    function nextId(list) {
        return list.reduce(function (max, x) { return Math.max(max, Number(x.id) || 0); }, 0) + 1;
    }

    function userList(state) {
        return SEED_USERS.map(function (u) { return { id: u.id, nama: u.nama, email: u.email, seed: u }; })
            .concat(state.users.map(function (u) { return { id: u.id, nama: u.nama, email: u.email, stored: u }; }));
    }

    /* ---------------------------------------------------------
       ENDPOINT (meniru file di folder /api)
    --------------------------------------------------------- */
    var routes = {};

    routes["get-cars"] = function () {
        var cars = allCars(loadState());
        return reply(200, { success: true, message: "Data mobil berhasil diambil", total: cars.length, data: cars });
    };

    routes["me"] = function () {
        var s = getSession();
        return reply(200, s ? { loggedIn: true, user: s } : { loggedIn: false });
    };

    routes["logout"] = function () {
        storeDel(SESSION_KEY);
        return reply(200, { success: true, message: "Anda sudah logout." });
    };

    routes["login"] = function (ctx) {
        var bad = needPost(ctx.method); if (bad) return bad;
        var email = getField(ctx.body, "email").trim().toLowerCase();
        var password = getField(ctx.body, "password");
        var found = userList(loadState()).filter(function (u) { return u.email === email; })[0];

        function fail() { return reply(401, { success: false, message: "Email atau password salah." }); }
        function accept(u) {
            storeSet(SESSION_KEY, JSON.stringify({ id: u.id, nama: u.nama, email: u.email, role: u.role }));
            return reply(200, { success: true, message: "Login berhasil.", role: u.role });
        }

        if (!found) return Promise.resolve(fail());
        if (found.seed) {
            return Promise.resolve(found.seed.password === password ? accept(found.seed) : fail());
        }
        return sha256(password).then(function (hash) {
            return found.stored.hash === hash ? accept(found.stored) : fail();
        });
    };

    routes["register"] = function (ctx) {
        var bad = needPost(ctx.method); if (bad) return bad;
        var nama = getField(ctx.body, "nama").trim();
        var email = getField(ctx.body, "email").trim().toLowerCase();
        var password = getField(ctx.body, "password");

        if (!nama || !email || !password) return reply(422, { success: false, message: "Semua kolom wajib diisi." });
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return reply(422, { success: false, message: "Format email tidak valid." });
        if (password.length < 8) return reply(422, { success: false, message: "Password minimal 8 karakter." });
        if (nama.length > 100 || email.length > 150) return reply(422, { success: false, message: "Isian terlalu panjang." });

        var state = loadState();
        if (userList(state).some(function (u) { return u.email === email; })) {
            return reply(409, { success: false, message: "Email sudah terdaftar." });
        }
        return sha256(password).then(function (hash) {
            state.users.push({ id: Math.max(100, nextId(state.users)), nama: nama, email: email, hash: hash, role: "user" });
            saveState(state);
            return reply(200, { success: true, message: "Pendaftaran berhasil. Silakan login." });
        });
    };

    routes["submit-sell"] = function (ctx) {
        var bad = needPost(ctx.method); if (bad) return bad;
        var b = ctx.body;
        var merek = getField(b, "merek").trim(), model = getField(b, "model").trim();
        var tahun = getField(b, "tahun").trim(), transmisi = getField(b, "transmisi").trim();
        var km = getField(b, "kilometer").trim(), nama = getField(b, "nama").trim();
        var telepon = getField(b, "telepon").replace(/[\s\-]/g, "");

        if (!merek || !model || !tahun || !transmisi || !km || !nama || !telepon) {
            return reply(422, { success: false, message: "Semua kolom wajib diisi." });
        }
        if (!/^\d+$/.test(km) || Number(km) > 1000000) {
            return reply(422, { success: false, message: "Kilometer harus berupa angka yang wajar." });
        }
        if (!/^(\+62|62|0)8[0-9]{8,12}$/.test(telepon)) {
            return reply(422, { success: false, message: "Nomor telepon tidak valid. Contoh: 081234567890" });
        }
        if (merek.length > 100 || model.length > 150 || tahun.length > 20 || transmisi.length > 30 || nama.length > 100) {
            return reply(422, { success: false, message: "Ada isian yang terlalu panjang." });
        }

        var state = loadState();
        var id = Math.max(nextId(SEED_SUBMISSIONS), nextId(state.submissions));
        state.submissions.push({
            id: id, brand: merek, model: model, year_label: tahun, transmission: transmisi,
            mileage: Number(km), seller_name: nama, phone: telepon, status: "menunggu",
            created_at: ymdhms(new Date())
        });
        saveState(state);
        return reply(200, { success: true, message: "Data berhasil dikirim. Tim kami akan segera menghubungi Anda." });
    };

    routes["admin-submissions"] = function () {
        var denied = needAdmin(); if (denied) return denied;
        return reply(200, { success: true, data: allSubmissions(loadState()) });
    };

    routes["admin-update-submission"] = function (ctx) {
        var bad = needPost(ctx.method) || needAdmin(); if (bad) return bad;
        var id = parseInt(getField(ctx.body, "id"), 10);
        var status = getField(ctx.body, "status").trim();
        if (!id || ["diterima", "ditolak"].indexOf(status) === -1) {
            return reply(422, { success: false, message: "Data pengajuan tidak valid." });
        }

        var state = loadState();
        var sub = allSubmissions(state).filter(function (s) { return s.id === id; })[0];
        if (!sub) return reply(404, { success: false, message: "Pengajuan tidak ditemukan." });
        if (sub.status !== "menunggu") return reply(409, { success: false, message: "Pengajuan ini sudah pernah diproses." });

        function mark(newStatus) {
            if (SEED_SUBMISSIONS.some(function (s) { return s.id === id; })) state.statusSub[id] = newStatus;
            else state.submissions.forEach(function (s) { if (s.id === id) s.status = newStatus; });
        }

        if (status === "ditolak") {
            mark("ditolak"); saveState(state);
            return reply(200, { success: true, message: "Pengajuan berhasil ditolak." });
        }

        var harga = parseInt(getField(ctx.body, "harga"), 10);
        var lokasi = getField(ctx.body, "lokasi").trim();
        var tahun = (getField(ctx.body, "tahun") || sub.year_label).trim();
        var deskripsi = getField(ctx.body, "deskripsi").trim();
        var tahunMax = new Date().getFullYear() + 1;

        if (!harga || harga < 1 || harga > 999999999999) return reply(422, { success: false, message: "Harga wajib berupa angka rupiah lebih dari nol." });
        if (!lokasi || lokasi.length > 150) return reply(422, { success: false, message: "Lokasi wajib diisi dan maksimal 150 karakter." });
        if (!/^[0-9]{4}$/.test(tahun) || Number(tahun) < 1950 || Number(tahun) > tahunMax) {
            return reply(422, { success: false, message: "Tahun mobil harus berupa tahun yang valid (contoh 2021)." });
        }
        if (deskripsi.length > 5000) return reply(422, { success: false, message: "Deskripsi maksimal 5000 karakter." });

        var slug = (sub.brand + "-" + sub.model + "-" + id).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
        var carId = Math.max(nextId(SEED_CARS), nextId(state.newCars));
        state.newCars.push({
            id: carId, slug: slug, brand: sub.brand, model: sub.model, car_type: null, year: Number(tahun),
            transmission: sub.transmission, mileage: sub.mileage, price: harga + ".00", location: lokasi,
            image: null, description: deskripsi || "Mobil ditambahkan melalui pengajuan penjual NioKamano.",
            status: "tersedia", created_at: ymdhms(new Date())
        });
        mark("diterima"); saveState(state);
        return reply(200, { success: true, message: "Pengajuan diterima dan mobil berhasil ditambahkan ke katalog.", car_id: carId });
    };

    routes["create-order"] = function (ctx) {
        var bad = needPost(ctx.method) || needLogin(); if (bad) return bad;
        var user = getSession();
        if (user.role !== "user") return reply(403, { success: false, message: "Akun ini tidak dapat mengajukan pembelian." });

        var slug = getField(ctx.body, "car_slug").trim();
        var phone = getField(ctx.body, "phone").trim();
        var note = getField(ctx.body, "note").trim();
        var phoneDigits = digits(phone);
        if (!slug || phoneDigits.length < 9 || phoneDigits.length > 15 || note.length > 1000) {
            return reply(422, { success: false, message: "Data pembelian tidak valid. Periksa mobil, nomor telepon, dan catatan." });
        }

        var state = loadState();
        var found = allCars(state).filter(function (c) { return c.slug === slug; })[0];
        if (!found) return reply(404, { success: false, message: "Mobil tidak ditemukan. Periksa slug pada URL detail mobil." });
        if (found.status !== "tersedia") return reply(409, { success: false, message: "Mobil sudah tidak tersedia." });

        var dupe = allOrders(state).some(function (o) {
            return o.user_id === user.id && o.car_id === found.id && o.status === "menunggu";
        });
        if (dupe) return reply(409, { success: false, message: "Kamu masih memiliki pengajuan menunggu untuk mobil ini." });

        var orderId = Math.max(nextId(SEED_ORDERS), nextId(state.orders));
        state.orders.push({
            id: orderId, user_id: user.id, car_id: found.id, buyer_name: user.nama, buyer_phone: phoneDigits,
            buyer_note: note || null, car_price: found.price, status: "menunggu", created_at: ymdhms(new Date())
        });
        saveState(state);
        return reply(201, {
            success: true,
            message: "Pengajuan pembelian berhasil dikirim. Admin akan menghubungi kamu untuk konfirmasi.",
            order_id: orderId
        });
    };

    function orderWithCar(state, o) {
        var c = allCars(state).filter(function (x) { return x.id === o.car_id; })[0] || {};
        return Object.assign({}, o, { brand: c.brand, model: c.model });
    }

    routes["user-orders"] = function () {
        var denied = needLogin(); if (denied) return denied;
        var user = getSession(), state = loadState();
        var rows = allOrders(state).filter(function (o) { return o.user_id === user.id; })
            .map(function (o) { return orderWithCar(state, o); });
        return reply(200, { success: true, data: rows });
    };

    routes["admin-orders"] = function () {
        var denied = needAdmin(); if (denied) return denied;
        var state = loadState();
        return reply(200, { success: true, data: allOrders(state).map(function (o) { return orderWithCar(state, o); }) });
    };

    routes["admin-update-order"] = function (ctx) {
        var bad = needPost(ctx.method) || needAdmin(); if (bad) return bad;
        var id = parseInt(getField(ctx.body, "id"), 10);
        var status = getField(ctx.body, "status").trim();
        if (!id || ["dikonfirmasi", "ditolak"].indexOf(status) === -1) {
            return reply(422, { success: false, message: "Data pengajuan pembelian tidak valid." });
        }

        var state = loadState();
        var order = allOrders(state).filter(function (o) { return o.id === id; })[0];
        if (!order) return reply(404, { success: false, message: "Pengajuan pembelian tidak ditemukan." });
        if (order.status !== "menunggu") return reply(409, { success: false, message: "Pengajuan ini sudah pernah diproses." });

        function setOrder(oid, newStatus) {
            if (SEED_ORDERS.some(function (o) { return o.id === oid; })) state.statusOrder[oid] = newStatus;
            else state.orders.forEach(function (o) { if (o.id === oid) o.status = newStatus; });
        }

        if (status === "ditolak") {
            setOrder(id, "ditolak"); saveState(state);
            return reply(200, { success: true, message: "Pengajuan pembelian ditolak." });
        }

        var found = allCars(state).filter(function (c) { return c.id === order.car_id; })[0];
        if (!found || found.status !== "tersedia") {
            return reply(409, { success: false, message: "Mobil sudah tidak tersedia. Pengajuan tidak dapat dikonfirmasi." });
        }

        state.carStatus[found.id] = "terjual";
        state.extraSales.push({
            id: 1000 + state.extraSales.length + 1, marketing_id: null, brand: found.brand, model: found.model,
            harga: Math.round(parseFloat(order.car_price)), customer_nama: order.buyer_name, tanggal_jual: ymd(new Date())
        });
        setOrder(id, "dikonfirmasi");
        allOrders(state).forEach(function (o) {
            if (o.car_id === found.id && o.id !== id && o.status === "menunggu") setOrder(o.id, "ditolak");
        });
        saveState(state);
        return reply(200, { success: true, message: "Pembelian dikonfirmasi. Status mobil menjadi terjual dan transaksi masuk ke laporan." });
    };

    /* ---------- Laporan (logika sama dengan admin-reports.php) ---------- */
    function groupSales(rows, keyFn, pickFn) {
        var map = {};
        rows.forEach(function (r) {
            var k = keyFn(r);
            if (!map[k]) map[k] = Object.assign(pickFn(r), { unit: 0, omzet: 0 });
            map[k].unit += 1; map[k].omzet += Number(r.harga);
        });
        return Object.keys(map).map(function (k) { return map[k]; });
    }
    function byUnitOmzet(a, b) { return b.unit - a.unit || b.omzet - a.omzet; }

    routes["admin-reports"] = function (ctx) {
        var denied = needAdmin(); if (denied) return denied;
        var state = loadState();
        var sales = allSales(state);
        var jenis = ctx.url.searchParams.get("jenis") || "";

        if (jenis === "terbanyak") {
            var from3 = ymd(monthsAgo(3));
            var rows = groupSales(sales.filter(function (s) { return s.tanggal_jual >= from3; }),
                function (r) { return r.brand + "|" + r.model; },
                function (r) { return { brand: r.brand, model: r.model }; }).sort(byUnitOmzet).slice(0, 10);
            return reply(200, { success: true, data: rows });
        }

        if (jenis === "merek") {
            var from12 = ymd(monthsAgo(12));
            var rowsM = groupSales(sales.filter(function (s) { return s.tanggal_jual >= from12; }),
                function (r) { return r.brand; }, function (r) { return { brand: r.brand }; }).sort(byUnitOmzet);
            return reply(200, { success: true, data: rowsM });
        }

        if (jenis === "marketing") {
            var fromY = ymd(monthsAgo(12));
            var rowsK = SEED_MARKETING.filter(function (m) { return m.status === "aktif"; }).map(function (m) {
                var mine = sales.filter(function (s) { return s.marketing_id === m.id && s.tanggal_jual >= fromY; });
                return { id: m.id, nama: m.nama, unit: mine.length,
                         omzet: mine.reduce(function (t, s) { return t + Number(s.harga); }, 0) };
            }).sort(byUnitOmzet);
            return reply(200, { success: true, data: rowsK });
        }

        if (jenis === "reward") {
            var mulai = ctx.url.searchParams.get("mulai") || ymd(monthsAgo(12));
            var akhir = ctx.url.searchParams.get("akhir") || ymd(new Date());
            var valid = /^\d{4}-\d{2}-\d{2}$/;
            if (!valid.test(mulai) || !valid.test(akhir)) {
                return reply(422, { success: false, message: "Format tanggal harus YYYY-MM-DD." });
            }
            var presensi = presensiRows();
            var today = ymd(new Date());
            var rowsR = SEED_MARKETING.filter(function (m) { return m.status === "aktif"; }).map(function (m) {
                var inRange = function (d) { return d >= mulai && d <= akhir; };
                var unit = sales.filter(function (s) { return s.marketing_id === m.id && inRange(s.tanggal_jual); }).length;
                var pres = presensi.filter(function (p) { return p.marketing_id === m.id && inRange(p.tanggal); });
                var hadir = pres.filter(function (p) { return p.status === "hadir"; }).length;
                var revs = SEED_REVIEWS.filter(function (r) { return r[0] === m.id && inRange(today); });
                var rating = revs.length ? revs.reduce(function (t, r) { return t + r[2]; }, 0) / revs.length : null;
                return { id: m.id, nama: m.nama, unit: unit, hadir: hadir, total_hari: pres.length, rating: rating };
            });

            var B_JUAL = 50, B_HADIR = 30, B_REVIEW = 20;
            var maxUnit = rowsR.reduce(function (mx, r) { return Math.max(mx, r.unit); }, 0);
            rowsR.forEach(function (r) {
                var skorJual = maxUnit > 0 ? (r.unit / maxUnit) * B_JUAL : 0;
                var persen = r.total_hari > 0 ? r.hadir / r.total_hari : 0;
                var skorHadir = persen * B_HADIR;
                var rating = r.rating !== null ? r.rating : 0;
                var skorReview = (rating / 5) * B_REVIEW;
                r.persen_hadir = round(persen * 100, 1);
                r.rating = r.rating !== null ? round(rating, 2) : null;
                r.skor_jual = round(skorJual, 1);
                r.skor_hadir = round(skorHadir, 1);
                r.skor_review = round(skorReview, 1);
                r.skor_total = round(skorJual + skorHadir + skorReview, 1);
            });
            rowsR.sort(function (a, b) { return b.skor_total - a.skor_total; });
            rowsR.forEach(function (r, i) { r.peringkat = i + 1; });
            return reply(200, {
                success: true, periode: { mulai: mulai, akhir: akhir },
                bobot: { penjualan: B_JUAL, presensi: B_HADIR, review: B_REVIEW }, data: rowsR
            });
        }

        return reply(400, { success: false, message: "Jenis laporan tidak dikenal." });
    };

    /* ---------------------------------------------------------
       PENGALIH fetch()
    --------------------------------------------------------- */
    var realFetch = window.fetch.bind(window);
    var apiPattern = /(?:^|\/)api\/([a-z-]+)\.php(?:[?#].*)?$/;

    window.fetch = function (input, init) {
        var raw = typeof input === "string" ? input : (input && input.url) || String(input);
        var match = apiPattern.exec(raw);
        if (!match || !routes[match[1]]) return realFetch(input, init);

        init = init || {};
        var ctx = {
            method: String(init.method || (input && input.method) || "GET").toUpperCase(),
            body: init.body,
            url: new URL(raw, location.href)
        };
        return Promise.resolve(routes[match[1]](ctx));
    };

    /* ---------------------------------------------------------
       SPANDUK "MODE DEMO"
    --------------------------------------------------------- */
    document.addEventListener("DOMContentLoaded", function () {
        if (!document.body) return;
        var bar = document.createElement("div");
        bar.setAttribute("role", "note");
        bar.style.cssText = "background:#fff3cd;color:#664d03;border-bottom:1px solid #ffecb5;" +
            "padding:8px 14px;font:600 13px/1.4 system-ui,Arial,sans-serif;text-align:center;";
        bar.appendChild(document.createTextNode(
            "MODE DEMO: data tersimpan di browser Anda (bukan server). Akun: admin-demo@niokamano.test / AdminDemo2026! dan demo@niokamano.test / NioDemo2026!  "));
        var reset = document.createElement("a");
        reset.href = "#";
        reset.textContent = "Reset data demo";
        reset.style.cssText = "color:#664d03;text-decoration:underline;margin-left:6px;";
        reset.addEventListener("click", function (e) {
            e.preventDefault();
            storeDel(STATE_KEY); storeDel(SESSION_KEY);
            location.reload();
        });
        bar.appendChild(reset);
        document.body.insertBefore(bar, document.body.firstChild);
    });
})();
