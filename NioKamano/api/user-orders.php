
<?php
require_once __DIR__ . "/config.php";
require_once __DIR__ . "/auth-helper.php";

wajibLogin();

$user = $_SESSION["user"];

try {
    $stmt = $pdo->prepare("
        SELECT
            o.id,
            o.buyer_name,
            o.buyer_phone,
            o.car_price,
            o.buyer_note,
            o.status,
            o.created_at,
            c.brand,
            c.model
        FROM purchase_orders o
        INNER JOIN cars c ON c.id = o.car_id
        WHERE o.user_id = :user_id
        ORDER BY o.created_at DESC
    ");

    $stmt->execute([
        ":user_id" => $user["id"]
    ]);

    $orders = $stmt->fetchAll(PDO::FETCH_ASSOC);

    balas(200, [
        "success" => true,
        "data" => $orders
    ]);

} catch (Throwable $e) {
    balas(500, [
        "success" => false,
        "message" => "Gagal mengambil riwayat pembelian."
    ]);
}
