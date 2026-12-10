<?php
require_once __DIR__ . "/config.php";
require_once __DIR__ . "/auth-helper.php";

wajibPost();
wajibAdmin();

$orderId = filter_input(INPUT_POST, "id", FILTER_VALIDATE_INT);
$status = trim($_POST["status"] ?? "");
if (!$orderId || !in_array($status, ["dikonfirmasi", "ditolak"], true)) {
    balas(422, ["success" => false, "message" => "Data pengajuan pembelian tidak valid."]);
}

try {
    $pdo->beginTransaction();

    $stmt = $pdo->prepare("SELECT * FROM purchase_orders WHERE id = :id FOR UPDATE");
    $stmt->execute([":id" => $orderId]);
    $order = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$order) {
        $pdo->rollBack();
        balas(404, ["success" => false, "message" => "Pengajuan pembelian tidak ditemukan."]);
    }
    if ($order["status"] !== "menunggu") {
        $pdo->rollBack();
        balas(409, ["success" => false, "message" => "Pengajuan ini sudah pernah diproses."]);
    }

    if ($status === "ditolak") {
        $update = $pdo->prepare("UPDATE purchase_orders SET status = 'ditolak' WHERE id = :id");
        $update->execute([":id" => $orderId]);
        $pdo->commit();
        balas(200, ["success" => true, "message" => "Pengajuan pembelian ditolak."]);
    }

    $carStmt = $pdo->prepare("SELECT id, brand, model, status FROM cars WHERE id = :id FOR UPDATE");
    $carStmt->execute([":id" => $order["car_id"]]);
    $car = $carStmt->fetch(PDO::FETCH_ASSOC);

    if (!$car || $car["status"] !== "tersedia") {
        $pdo->rollBack();
        balas(409, ["success" => false, "message" => "Mobil sudah tidak tersedia. Pengajuan tidak dapat dikonfirmasi."]);
    }

    $sold = $pdo->prepare("UPDATE cars SET status = 'terjual' WHERE id = :id AND status = 'tersedia'");
    $sold->execute([":id" => $car["id"]]);
    if ($sold->rowCount() !== 1) {
        $pdo->rollBack();
        balas(409, ["success" => false, "message" => "Status mobil berubah. Silakan muat ulang data."]);
    }

    $sales = $pdo->prepare(
        "INSERT INTO sales (car_id, marketing_id, brand, model, harga, customer_nama, tanggal_jual)
         VALUES (:car_id, NULL, :brand, :model, :harga, :customer_nama, CURDATE())"
    );
    $sales->execute([
        ":car_id" => $car["id"],
        ":brand" => $car["brand"],
        ":model" => $car["model"],
        ":harga" => (int) round((float) $order["car_price"]),
        ":customer_nama" => $order["buyer_name"]
    ]);

    $update = $pdo->prepare("UPDATE purchase_orders SET status = 'dikonfirmasi' WHERE id = :id");
    $update->execute([":id" => $orderId]);

    // Pengajuan lain untuk unit yang sama tidak boleh tetap menunggu setelah unit terjual.
    $others = $pdo->prepare(
        "UPDATE purchase_orders SET status = 'ditolak'
         WHERE car_id = :car_id AND id <> :order_id AND status = 'menunggu'"
    );
    $others->execute([":car_id" => $car["id"], ":order_id" => $orderId]);

    $pdo->commit();
    balas(200, ["success" => true, "message" => "Pembelian dikonfirmasi. Status mobil menjadi terjual dan transaksi masuk ke laporan."]);
} catch (Throwable $e) {
    if ($pdo->inTransaction()) $pdo->rollBack();
    balas(500, ["success" => false, "message" => "Terjadi kesalahan saat mengonfirmasi pembelian."]);
}
