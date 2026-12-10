<?php

header("Content-Type: application/json; charset=UTF-8");

require_once __DIR__ . "/config.php";

function balas($kode, $sukses, $pesan) {
    http_response_code($kode);
    echo json_encode(["success" => $sukses, "message" => $pesan], JSON_UNESCAPED_UNICODE);
    exit;
}

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    balas(405, false, "Metode tidak diizinkan.");
}

// Ambil dan bersihkan input (nama field = atribut name di formulir)
$merek     = trim($_POST["merek"] ?? "");
$model     = trim($_POST["model"] ?? "");
$tahun     = trim($_POST["tahun"] ?? "");
$transmisi = trim($_POST["transmisi"] ?? "");
$kilometer = trim($_POST["kilometer"] ?? "");
$nama      = trim($_POST["nama"] ?? "");
$telepon   = preg_replace("/[\s\-]/", "", $_POST["telepon"] ?? "");

// Validasi
if ($merek === "" || $model === "" || $tahun === "" || $transmisi === "" ||
    $kilometer === "" || $nama === "" || $telepon === "") {
    balas(422, false, "Semua kolom wajib diisi.");
}

$merekDiizinkan = ["Toyota", "Honda", "Mitsubishi", "Suzuki", "Daihatsu", "Lainnya"];
$transmisiDiizinkan = ["Automatic", "Manual"];
if (!in_array($merek, $merekDiizinkan, true)) {
    balas(422, false, "Pilihan merek mobil tidak valid.");
}
if (!in_array($transmisi, $transmisiDiizinkan, true)) {
    balas(422, false, "Pilihan transmisi tidak valid.");
}
if (!preg_match("/^(20[0-9]{2}|Lama)$/", $tahun)) {
    balas(422, false, "Pilihan tahun kendaraan tidak valid.");
}
if (mb_strlen($model) < 2 || mb_strlen($nama) < 2) {
    balas(422, false, "Nama dan model mobil minimal 2 karakter.");
}

if (!ctype_digit($kilometer) || (int)$kilometer > 1000000) {
    balas(422, false, "Kilometer harus berupa angka yang wajar.");
}

if (!preg_match("/^(\+62|62|0)8[0-9]{8,12}$/", $telepon)) {
    balas(422, false, "Nomor telepon tidak valid. Contoh: 081234567890");
}

// Batas panjang sesuai ukuran kolom di tabel
if (mb_strlen($merek) > 100 || mb_strlen($model) > 150 || mb_strlen($tahun) > 20 ||
    mb_strlen($transmisi) > 30 || mb_strlen($nama) > 100) {
    balas(422, false, "Ada isian yang terlalu panjang.");
}

// Simpan (prepared statement = aman dari SQL injection)
try {
    $stmt = $pdo->prepare(
        "INSERT INTO seller_submissions
            (brand, model, year_label, transmission, mileage, seller_name, phone)
         VALUES
            (:brand, :model, :year_label, :transmission, :mileage, :seller_name, :phone)"
    );

    $stmt->execute([
        ":brand"        => $merek,
        ":model"        => $model,
        ":year_label"   => $tahun,
        ":transmission" => $transmisi,
        ":mileage"      => (int) $kilometer,
        ":seller_name"  => $nama,
        ":phone"        => $telepon,
    ]);

    balas(200, true, "Data berhasil dikirim. Tim kami akan segera menghubungi Anda.");

} catch (PDOException $e) {
    balas(500, false, "Terjadi kesalahan pada server. Coba lagi nanti.");
}