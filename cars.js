const CATALOG_API_URL = "api/get-cars.php";

const CAR_COLUMNS = {
    id:           ["id"],
    slug:         ["slug"],
    brand:        ["brand", "merek"],
    name:         ["model", "name", "nama", "nama_mobil", "title"],
    type:         ["car_type","type", "tipe", "kategori", "category", "body_type"],
    transmission: ["transmission", "transmisi"],
    price:        ["price", "harga"],
    year:         ["year", "year_label", "tahun"],
    km:           ["mileage", "km", "kilometer"],
    image:        ["image", "gambar", "foto", "image_url", "photo"],
    location:     ["location", "lokasi"],
    status:       ["status"],
    description:  ["description", "deskripsi", "keterangan"]
};

function pick(row, keys, fallback = "") {
    for (const k of keys) {
        if (row[k] !== undefined && row[k] !== null && row[k] !== "") {
            return row[k];
        }
    }
    return fallback;
}

function escapeHtml(value) {
    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

// Harga >= 1.000.000 dianggap rupiah penuh, selain itu dianggap "juta"
function priceInJuta(raw) {
    const n = Number(String(raw).replace(/[^\d.]/g, ""));
    if (!isFinite(n) || n <= 0) return 0;
    return n >= 1000000 ? n / 1000000 : n;
}

function formatPrice(juta) {
    if (!juta) return "Hubungi kami";
    const text = Number.isInteger(juta)
        ? String(juta)
        : juta.toLocaleString("id-ID", { maximumFractionDigits: 1 });
    return "Rp " + text + " Juta";
}

function formatKm(raw) {
    const n = Number(String(raw).replace(/[^\d]/g, ""));
    return n ? n.toLocaleString("id-ID") + " km" : "-";
}

// Samakan penulisan agar cocok dengan nilai filter (misal "HONDA" -> "Honda")
function canonical(value, allowed) {
    const v = String(value).trim().toLowerCase();
    const hit = allowed.find(a => a.toLowerCase() === v);
    return hit || String(value).trim();
}

// Foto mobil disimpan sebagai aset statis frontend di folder Picture/.
// Dengan demikian, gambar tidak perlu diunggah atau diambil dari backend/database.
// Pemetaan berdasarkan nama/model agar tetap muncul walaupun kolom image di DB kosong.
const FRONTEND_CAR_IMAGES = [
    { keys: ["avanza"], file: "ToyotaAvanza1.5G.jpg" },
    { keys: ["fortuner"], file: "ToyotaFortuner2.4.jpg" },
    { keys: ["brio"], file: "HondaBrioSatyaE.jpg" },
    { keys: ["civic"], file: "HondaCivicTurbo.jpg" },
    { keys: ["hr-v", "hrv"], file: "HondaHR-vSE.jpg" },
    { keys: ["xpander"], file: "MitsubishiXpander.jpg" },
    { keys: ["xl7"], file: "SuzukiXL7Alpha.jpg" },
    { keys: ["terios"], file: "DaihatsuTeriosR.jpg" }
];

function normalizeImage(path, carName = "") {
    const name = String(carName || "").toLowerCase();
    const matched = FRONTEND_CAR_IMAGES.find(item => item.keys.some(key => name.includes(key)));
    if (matched) return "Picture/" + matched.file;

    // Bila model tidak dikenal, gunakan gambar sampul lokal sebagai fallback.
    return "Picture/sampulBackground.png";
}

function normalizeCar(row) {
    const juta = priceInJuta(pick(row, CAR_COLUMNS.price, 0));
    const brand = canonical(pick(row, CAR_COLUMNS.brand),
        ["Toyota", "Honda", "Mitsubishi", "Suzuki", "Daihatsu", "Hyundai", "Nissan", "Wuling"]);

    // Kolom model biasanya tanpa merek ("Avanza 1.5 G"): tambahkan merek di depan
    let name = String(pick(row, CAR_COLUMNS.name, "Mobil"));
    if (brand && !name.toLowerCase().startsWith(String(brand).toLowerCase())) {
        name = brand + " " + name;
    }

    return {
        id: pick(row, CAR_COLUMNS.id),
        key: String(pick(row, CAR_COLUMNS.slug, pick(row, CAR_COLUMNS.id))),
        brand: brand,
        name: name,
        type: canonical(pick(row, CAR_COLUMNS.type), ["MPV", "SUV", "Hatchback", "Sedan"]),
        transmission: canonical(pick(row, CAR_COLUMNS.transmission), ["Automatic", "Manual", "CVT"]),
        priceJuta: juta,
        priceText: formatPrice(juta),
        year: pick(row, CAR_COLUMNS.year, "-"),
        kmText: formatKm(pick(row, CAR_COLUMNS.km, "")),
        image: normalizeImage(pick(row, CAR_COLUMNS.image), name),
        location: pick(row, CAR_COLUMNS.location, "Lokasi belum dicantumkan"),
        description: String(pick(row, CAR_COLUMNS.description, "Informasi kendaraan belum tersedia.")),
        status: String(pick(row, CAR_COLUMNS.status, "tersedia")).toLowerCase()
    };
}

// Hanya mobil berstatus "tersedia" yang ditampilkan
function isAvailable(car) {
    return car.status === "tersedia";
}

const GITHUB_DEMO_CARS = [
    { id: 1, slug: "toyota-avanza", brand: "Toyota", model: "Avanza 1.5 G", car_type: "MPV", transmission: "Automatic", price: 185000000, year: 2021, mileage: 32000, location: "Tangerang Selatan", status: "tersedia" },
    { id: 2, slug: "honda-brio", brand: "Honda", model: "Brio Satya E", car_type: "Hatchback", transmission: "Manual", price: 145000000, year: 2022, mileage: 18000, location: "Jakarta Selatan", status: "tersedia" },
    { id: 3, slug: "mitsubishi-xpander", brand: "Mitsubishi", model: "Xpander", car_type: "MPV", transmission: "Automatic", price: 225000000, year: 2021, mileage: 27000, location: "Depok", status: "tersedia" },
    { id: 4, slug: "suzuki-xl7", brand: "Suzuki", model: "XL7 Alpha", car_type: "SUV", transmission: "Automatic", price: 210000000, year: 2022, mileage: 22000, location: "Bekasi", status: "tersedia" },
    { id: 5, slug: "daihatsu-terios", brand: "Daihatsu", model: "Terios R", car_type: "SUV", transmission: "Automatic", price: 195000000, year: 2020, mileage: 35000, location: "Bogor", status: "tersedia" },
    { id: 6, slug: "toyota-fortuner", brand: "Toyota", model: "Fortuner 2.4", car_type: "SUV", transmission: "Automatic", price: 390000000, year: 2020, mileage: 41000, location: "Tangerang", status: "tersedia" },
    { id: 7, slug: "honda-civic", brand: "Honda", model: "Civic Turbo", car_type: "Sedan", transmission: "CVT", price: 330000000, year: 2019, mileage: 39000, location: "Jakarta Barat", status: "tersedia" },
    { id: 8, slug: "honda-hrv", brand: "Honda", model: "HR-V SE", car_type: "SUV", transmission: "CVT", price: 285000000, year: 2021, mileage: 25000, location: "Tangerang Selatan", status: "tersedia" }
];

async function fetchCars() {
    // GitHub Pages tidak dapat menjalankan PHP/MySQL. Gunakan katalog simulasi
    // dan gambar lokal dari folder Picture agar tampilan frontend tetap dapat diuji.
    if (location.hostname.endsWith("github.io")) {
        return GITHUB_DEMO_CARS.map(normalizeCar);
    }
    const response = await fetch(CATALOG_API_URL, {
        headers: { "Accept": "application/json" },
        cache: "no-store"
    });
    if (!response.ok) throw new Error("Server mengembalikan status " + response.status);

    const json = await response.json();
    if (!json.success || !Array.isArray(json.data)) {
        throw new Error(json.message || "Format respons API tidak sesuai.");
    }
    return json.data.map(normalizeCar);
}

function carCardCatalog(car) {
    return `
<article class="buy-car-card"
    data-brand="${escapeHtml(car.brand)}"
    data-type="${escapeHtml(car.type)}"
    data-transmission="${escapeHtml(car.transmission)}"
    data-price="${car.priceJuta}"
    data-year="${escapeHtml(car.year)}">
    <div class="buy-car-image">
        <img src="${escapeHtml(car.image)}" alt="${escapeHtml(car.name)}" loading="lazy" onerror="this.onerror=null;this.src='Picture/sampulBackground.png'">
        <span class="condition-badge">Tersedia</span>
    </div>
    <div class="buy-car-info">
        <span class="buy-car-brand">${escapeHtml(car.brand)}</span>
        <h3>${escapeHtml(car.name)}</h3>
        <div class="buy-car-spec">
            <span><i class="fa-regular fa-calendar"></i> ${escapeHtml(car.year)}</span>
            <span><i class="fa-solid fa-gauge"></i> ${escapeHtml(car.kmText)}</span>
            <span>${escapeHtml(car.transmission)}</span>
        </div>
        <div class="buy-car-price">
            <small>Harga</small>
            <strong>${escapeHtml(car.priceText)}</strong>
        </div>
        <div class="buy-car-location">
            <i class="fa-solid fa-location-dot"></i> ${escapeHtml(car.location)}
        </div>
        <a href="detail-mobil.html?id=${encodeURIComponent(car.key)}" class="buy-car-detail">Lihat Detail</a>
    </div>
</article>`;
}

function statusMessage(text, isError) {
    return `<p style="grid-column:1/-1;text-align:center;padding:30px;${isError ? "color:#b00020;font-weight:600;" : ""}">${escapeHtml(text)}</p>`;
}
