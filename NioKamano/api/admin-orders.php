<?php
require_once __DIR__ . "/config.php";
require_once __DIR__ . "/auth-helper.php";

wajibAdmin();

try {
    $stmt = $pdo->query(
        "SELECT o.id, o.buyer_name, o.buyer_phone, o.buyer_note, o.car_price,
                o.status, o.created_at, c.brand, c.model, c.id AS car_id
         FROM purchase_orders o
         INNER JOIN cars c ON c.id = o.car_id
         ORDER BY o.created_at DESC"
    );
    balas(200, ["success" => true, "data" => $stmt->fetchAll(PDO::FETCH_ASSOC)]);
} catch (PDOException $e) {
    balas(500, ["success" => false, "message" => "Gagal memuat pengajuan pembelian. Pastikan migrasi database sudah dijalankan."]);
}
