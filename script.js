/* =========================================
   SEARCH DARI HOMEPAGE (index.html)
========================================= */

function searchFromHome() {
    // Menangkap elemen input dari hero search
    const input = document.getElementById("heroSearch");

    // Pastikan elemen ada di halaman ini
    if (!input) {
        return;
    }

    // Mengambil nilai teks yang diketik pengguna
    const keyword = input.value.trim();

    // Validasi jika input kosong
    if (keyword === "") {
        alert("Silakan masukkan merek atau model mobil.");
        input.focus();
        return;
    }

    // Melempar pengguna ke halaman mobil.html beserta parameter search di URL
    window.location.href = "mobil.html?search=" + encodeURIComponent(keyword) + "#katalog";
}

/* =========================================
   SEARCH BERDASARKAN MEREK (QUICK SEARCH)
========================================= */

function searchBrand(brand) {
    window.location.href = "mobil.html?brand=" + encodeURIComponent(brand) + "#katalog";
}

/* =========================================
   MOBILE MENU TOGGLE
========================================= */

function toggleMenu() {
    const menu = document.querySelector(".nav-menu");
    const button = document.querySelector(".mobile-menu-btn");

    if (!menu || !button) return;

    const isOpen = menu.classList.toggle("mobile-active");
    button.setAttribute("aria-expanded", String(isOpen));
    button.setAttribute("aria-label", isOpen ? "Tutup menu navigasi" : "Buka menu navigasi");

    const icon = button.querySelector("i");
    if (icon) {
        icon.classList.toggle("fa-bars", !isOpen);
        icon.classList.toggle("fa-xmark", isOpen);
    }
}

// Tutup menu setelah pengguna memilih salah satu tautan.
document.addEventListener("DOMContentLoaded", function () {
    const menu = document.querySelector(".nav-menu");
    const button = document.querySelector(".mobile-menu-btn");

    if (!menu || !button) return;

    menu.querySelectorAll("a").forEach(function (link) {
        link.addEventListener("click", function () {
            menu.classList.remove("mobile-active");
            button.setAttribute("aria-expanded", "false");
            button.setAttribute("aria-label", "Buka menu navigasi");

            const icon = button.querySelector("i");
            if (icon) {
                icon.classList.remove("fa-xmark");
                icon.classList.add("fa-bars");
            }
        });
    });
});

/* =========================================
   EVENT LISTENER: ENTER UNTUK SEARCH
========================================= */

const heroSearch = document.getElementById("heroSearch");

if (heroSearch) {
    heroSearch.addEventListener("keydown", function(event) {
        // Mengeksekusi pencarian jika tombol Enter ditekan
        if (event.key === "Enter") {
            searchFromHome();
        }
    });
}


/* =========================================
   MENAMPILKAN MOBIL DARI DATABASE MYSQL
========================================= */

// API berada di folder "api" dalam proyek ini.
const CARS_API_URL = "api/get-cars.php";

function formatHargaMobil(value) {
    const harga = Number(value);

    if (!Number.isFinite(harga)) {
        return "Hubungi kami";
    }

    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0
    }).format(harga);
}

function buatUrlGambarMobil(pathGambar) {
    if (!pathGambar) return "";

    // Database dapat menyimpan path dengan backslash, misalnya Picture\\mobil.jpg.
    const path = String(pathGambar).replace(/\\/g, "/").replace(/^\/+/, "");

    // URL gambar absolut dari server lain tetap didukung.
    if (/^https?:\/\//i.test(path)) return path;

    return new URL(path, document.baseURI).href;
}

function buatElemenSpesifikasi(iconClass, teks) {
    const item = document.createElement("span");
    const icon = document.createElement("i");

    icon.className = iconClass;
    item.append(icon, document.createTextNode(" " + teks));

    return item;
}

function buatCardMobil(mobil) {
    const card = document.createElement("article");
    card.className = "car-card";

    // Foto mobil dan label status.
    const areaGambar = document.createElement("div");
    areaGambar.className = "car-image";

    const gambar = document.createElement("img");
    gambar.alt = [mobil.brand, mobil.model].filter(Boolean).join(" ");
    gambar.loading = "lazy";

    const urlGambar = buatUrlGambarMobil(mobil.image);
    if (urlGambar) {
        gambar.src = urlGambar;
        gambar.onerror = function () {
            // Sembunyikan gambar yang tidak ditemukan agar card tetap rapi.
            this.style.display = "none";
        };
    } else {
        gambar.style.display = "none";
    }

    const badge = document.createElement("span");
    badge.className = "car-badge";
    badge.textContent = mobil.status || "Tersedia";

    areaGambar.append(gambar, badge);

    // Informasi mobil.
    const info = document.createElement("div");
    info.className = "car-info";

    const merek = document.createElement("span");
    merek.className = "car-brand";
    merek.textContent = mobil.brand || "-";

    const nama = document.createElement("h3");
    nama.textContent = mobil.model || mobil.brand || "Mobil";

    const spesifikasi = document.createElement("div");
    spesifikasi.className = "car-specs";
    spesifikasi.append(
        buatElemenSpesifikasi("fa-regular fa-calendar", mobil.year || "-"),
        buatElemenSpesifikasi(
            "fa-solid fa-gauge",
            `${Number(mobil.mileage || 0).toLocaleString("id-ID")} km`
        ),
        buatElemenSpesifikasi("fa-solid fa-gears", mobil.transmission || "-")
    );

    const areaHarga = document.createElement("div");
    areaHarga.className = "car-price";

    const detailHarga = document.createElement("div");
    const labelHarga = document.createElement("small");
    labelHarga.textContent = "Harga";
    const harga = document.createElement("strong");
    harga.textContent = formatHargaMobil(mobil.price);
    detailHarga.append(labelHarga, harga);

    const tombolDetail = document.createElement("a");
    tombolDetail.className = "detail-button";
    tombolDetail.href =
        "detail-mobil.html?id=" + encodeURIComponent(mobil.slug || mobil.id);
    tombolDetail.textContent = "Detail";

    areaHarga.append(detailHarga, tombolDetail);
    info.append(merek, nama, spesifikasi, areaHarga);
    card.append(areaGambar, info);

    return card;
}

async function muatMobilPilihan() {
    const daftarMobil = document.getElementById("featuredCars");
    if (!daftarMobil) return;

    try {
        if (window.location.hostname.endsWith("github.io")) {
            const demoCars = [
                { id: 1, slug: "toyota-avanza", brand: "Toyota", model: "Avanza 1.5 G", year: 2021, mileage: 32000, transmission: "Automatic", price: 185000000, image: "Picture/ToyotaAvanza1.5G.jpg", status: "Tersedia" },
                { id: 2, slug: "honda-brio", brand: "Honda", model: "Brio Satya E", year: 2022, mileage: 18000, transmission: "Manual", price: 145000000, image: "Picture/HondaBrioSatyaE.jpg", status: "Tersedia" },
                { id: 3, slug: "mitsubishi-xpander", brand: "Mitsubishi", model: "Xpander", year: 2021, mileage: 27000, transmission: "Automatic", price: 225000000, image: "Picture/MitsubishiXpander.jpg", status: "Tersedia" },
                { id: 4, slug: "suzuki-xl7", brand: "Suzuki", model: "XL7 Alpha", year: 2022, mileage: 22000, transmission: "Automatic", price: 210000000, image: "Picture/SuzukiXL7Alpha.jpg", status: "Tersedia" }
            ];
            daftarMobil.replaceChildren();
            demoCars.forEach(function(mobil) { daftarMobil.appendChild(buatCardMobil(mobil)); });
            return;
        }
        const response = await fetch(CARS_API_URL, {
            method: "GET",
            headers: { "Accept": "application/json" },
            cache: "no-store"
        });

        if (!response.ok) {
            throw new Error("HTTP " + response.status);
        }

        const hasil = await response.json();

        if (!hasil.success || !Array.isArray(hasil.data)) {
            throw new Error(hasil.message || "Format respons API tidak sesuai.");
        }

        // Tampilkan mobil berstatus tersedia. Jika status tidak dikirim API,
        // data tetap ditampilkan.
        const mobilTersedia = hasil.data.filter(function (mobil) {
            return !mobil.status ||
                String(mobil.status).toLowerCase() === "tersedia";
        });

        daftarMobil.replaceChildren();

        if (mobilTersedia.length === 0) {
            daftarMobil.textContent = "Belum ada mobil yang tersedia.";
            return;
        }

        mobilTersedia.forEach(function (mobil) {
            daftarMobil.appendChild(buatCardMobil(mobil));
        });
    } catch (error) {
        console.error("Gagal memuat data mobil dari API:", error);
        daftarMobil.textContent =
            "Data mobil belum dapat dimuat. Pastikan Apache/MySQL aktif dan API dapat diakses.";
    }
}

document.addEventListener("DOMContentLoaded", muatMobilPilihan);

/* =========================================
   STATUS LOGIN DI NAVBAR
========================================= */
document.addEventListener("DOMContentLoaded", async function () {
    const authLink = document.getElementById("authLink");
    if (!authLink) return;

    if (window.location.hostname.endsWith("github.io")) {
        const raw = localStorage.getItem("niokamano_github_demo_user");
        if (!raw) return;
        let demoUser;
        try { demoUser = JSON.parse(raw); } catch (_) { localStorage.removeItem("niokamano_github_demo_user"); return; }
        authLink.textContent = "Keluar (" + (demoUser.nama || "Demo").split(" ")[0] + ")";
        if (demoUser.role === "admin") {
            const menu = document.querySelector(".nav-menu");
            if (menu && !menu.querySelector('a[href="admin.html"]')) {
                const link = document.createElement("a");
                link.href = "admin.html"; link.textContent = "Dashboard"; menu.appendChild(link);
            }
        }
        authLink.href = "#";
        authLink.addEventListener("click", function(event) {
            event.preventDefault();
            localStorage.removeItem("niokamano_github_demo_user");
            window.location.href = "index.html";
        });
        return;
    }

    try {
        const response = await fetch("api/me.php", { cache: "no-store" });
        const hasil = await response.json();
        if (!hasil.loggedIn) return;

        authLink.textContent = "Keluar (" + hasil.user.nama.split(" ")[0] + ")";
        if (hasil.user.role === "admin") {
            const menu = document.querySelector(".nav-menu");
            if (menu && !menu.querySelector('a[href="admin.html"]')) {
                const tautan = document.createElement("a");
                tautan.href = "admin.html";
                tautan.textContent = "Dashboard";
                menu.appendChild(tautan);
            }
        }
        authLink.href = "#";
        authLink.addEventListener("click", async function (event) {
            event.preventDefault();
            await fetch("api/logout.php", { method: "POST" });
            window.location.href = "index.html";
        });
    } catch (error) {
        console.error(error);
    }
});
