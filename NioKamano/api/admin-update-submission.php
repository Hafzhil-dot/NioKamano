<?php
require_once __DIR__ . "/config.php";
require_once __DIR__ . "/auth-helper.php";

wajibPost();
wajibAdmin();

$id = filter_input(INPUT_POST, "id", FILTER_VALIDATE_INT);
$status = trim($_POST["status"] ?? "");

if (!$id || !in_array($status, ["diterima", "ditolak"], true)) {
    balas(422, ["success" => false, "message" => "Data pengajuan tidak valid."]);
}

try {
    $pdo->beginTransaction();

    // Kunci baris agar pengajuan yang sama tidak diproses dua kali secara bersamaan.
    $cek = $pdo->prepare("SELECT * FROM seller_submissions WHERE id = :id FOR UPDATE");
    $cek->execute([":id" => $id]);
    $pengajuan = $cek->fetch(PDO::FETCH_ASSOC);

    if (!$pengajuan) {
        $pdo->rollBack();
        balas(404, ["success" => false, "message" => "Pengajuan tidak ditemukan."]);
    }
    if ($pengajuan["status"] !== "menunggu") {
        $pdo->rollBack();
        balas(409, ["success" => false, "message" => "Pengajuan ini sudah pernah diproses."]);
    }

    if ($status === "ditolak") {
        $ubah = $pdo->prepare("UPDATE seller_submissions SET status = 'ditolak' WHERE id = :id");
        $ubah->execute([":id" => $id]);
        $pdo->commit();
        balas(200, ["success" => true, "message" => "Pengajuan berhasil ditolak."]);
    }

    $harga = filter_var($_POST["harga"] ?? null, FILTER_VALIDATE_INT);
    $lokasi = trim($_POST["lokasi"] ?? "");
    $tahun = trim($_POST["tahun"] ?? $pengajuan["year_label"]);
    $deskripsi = trim($_POST["deskripsi"] ?? "");

    if (!$harga || $harga < 1 || $harga > 999999999999) {
        $pdo->rollBack();
        balas(422, ["success" => false, "message" => "Harga wajib berupa angka rupiah lebih dari nol."]);
    }
    if ($lokasi === "" || mb_strlen($lokasi) > 150) {
        $pdo->rollBack();
        balas(422, ["success" => false, "message" => "Lokasi wajib diisi dan maksimal 150 karakter."]);
    }
    $tahunSekarang = (int) date("Y") + 1;
    if (!preg_match('/^[0-9]{4}$/', $tahun) || (int) $tahun < 1950 || (int) $tahun > $tahunSekarang) {
        $pdo->rollBack();
        balas(422, ["success" => false, "message" => "Tahun mobil harus berupa tahun yang valid (contoh 2021)."]);
    }
    if (mb_strlen($deskripsi) > 5000) {
        $pdo->rollBack();
        balas(422, ["success" => false, "message" => "Deskripsi maksimal 5000 karakter."]);
    }

    $slugDasar = strtolower($pengajuan["brand"] . "-" . $pengajuan["model"] . "-" . $id);
    $slug = preg_replace('/[^a-z0-9]+/', '-', $slugDasar);
    $slug = trim($slug, '-');

    $masukMobil = $pdo->prepare(
        "INSERT INTO cars
            (slug, brand, model, year, transmission, mileage, price, location, description, status)
         VALUES
            (:slug, :brand, :model, :year, :transmission, :mileage, :price, :location, :description, 'tersedia')"
    );
    $masukMobil->execute([
        ":slug" => $slug,
        ":brand" => $pengajuan["brand"],
        ":model" => $pengajuan["model"],
        ":year" => (int) $tahun,
        ":transmission" => $pengajuan["transmission"],
        ":mileage" => (int) $pengajuan["mileage"],
        ":price" => $harga,
        ":location" => $lokasi,
        ":description" => $deskripsi !== "" ? $deskripsi : "Mobil ditambahkan melalui pengajuan penjual NioKamano.",
    ]);

    $carId = (int) $pdo->lastInsertId();
    $ubah = $pdo->prepare("UPDATE seller_submissions SET status = 'diterima' WHERE id = :id");
    $ubah->execute([":id" => $id]);

    $pdo->commit();
    balas(200, [
        "success" => true,
        "message" => "Pengajuan diterima dan mobil berhasil ditambahkan ke katalog.",
        "car_id" => $carId
    ]);

} catch (Throwable $e) {
    if ($pdo->inTransaction()) $pdo->rollBack();
    balas(500, ["success" => false, "message" => "Terjadi kesalahan saat memproses pengajuan."]);
}
