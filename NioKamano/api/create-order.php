<?php
require_once __DIR__ . "/config.php";
require_once __DIR__ . "/auth-helper.php";

wajibPost();
wajibLogin();

$user = $_SESSION["user"];
if (($user["role"] ?? "") !== "user") {
    balas(403, ["success" => false, "message" => "Akun ini tidak dapat mengajukan pembelian."]);
}

// URL katalog memakai slug (contoh: avanza), bukan ID numerik.
$carSlug = trim($_POST["car_slug"] ?? "");
$phone = trim($_POST["phone"] ?? "");
$note = trim($_POST["note"] ?? "");
$phoneDigits = preg_replace('/\D+/', '', $phone);
$noteLength = function_exists("mb_strlen") ? mb_strlen($note) : strlen($note);

if ($carSlug === "" || strlen($carSlug) > 190 ||
    strlen($phoneDigits) < 9 || strlen($phoneDigits) > 15 ||
    $noteLength > 1000) {
    balas(422, ["success" => false, "message" => "Data pembelian tidak valid. Periksa mobil, nomor telepon, dan catatan."]);
}

try {
    $pdo->beginTransaction();

    $stmt = $pdo->prepare(
        "SELECT id, model, price, status
         FROM cars
         WHERE slug = :slug
         FOR UPDATE"
    );
    $stmt->execute([":slug" => $carSlug]);
    $car = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$car) {
        $pdo->rollBack();
        balas(404, ["success" => false, "message" => "Mobil tidak ditemukan. Periksa slug pada URL detail mobil."]);
    }
    if ($car["status"] !== "tersedia") {
        $pdo->rollBack();
        balas(409, ["success" => false, "message" => "Mobil sudah tidak tersedia."]);
    }

    $cek = $pdo->prepare(
        "SELECT id FROM purchase_orders
         WHERE user_id = :user_id AND car_id = :car_id AND status = 'menunggu'
         LIMIT 1"
    );
    $cek->execute([
        ":user_id" => $user["id"],
        ":car_id" => $car["id"]
    ]);
    if ($cek->fetch()) {
        $pdo->rollBack();
        balas(409, ["success" => false, "message" => "Kamu masih memiliki pengajuan menunggu untuk mobil ini."]);
    }

    $insert = $pdo->prepare(
        "INSERT INTO purchase_orders
            (user_id, car_id, buyer_name, buyer_phone, buyer_note, car_price, status)
         VALUES (:user_id, :car_id, :buyer_name, :buyer_phone, :buyer_note, :car_price, 'menunggu')"
    );
    $insert->execute([
        ":user_id" => $user["id"],
        ":car_id" => $car["id"],
        ":buyer_name" => $user["nama"],
        ":buyer_phone" => $phoneDigits,
        ":buyer_note" => $note !== "" ? $note : null,
        ":car_price" => $car["price"]
    ]);

    $orderId = (int) $pdo->lastInsertId();
    $pdo->commit();

    balas(201, [
        "success" => true,
        "message" => "Pengajuan pembelian berhasil dikirim. Admin akan menghubungi kamu untuk konfirmasi.",
        "order_id" => $orderId
    ]);
} catch (Throwable $e) {
    if ($pdo->inTransaction()) $pdo->rollBack();
    error_log("create-order.php: " . $e->getMessage());
    balas(500, ["success" => false, "message" => "Terjadi kesalahan saat mengirim pengajuan. Periksa tabel purchase_orders dan log PHP."]);
}
