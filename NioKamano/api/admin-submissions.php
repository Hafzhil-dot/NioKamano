<?php
require_once __DIR__ . "/config.php";
require_once __DIR__ . "/auth-helper.php";

wajibAdmin();   // selain admin langsung ditolak

try {
    $stmt = $pdo->query(
        "SELECT id, brand, model, year_label, transmission, mileage,
                seller_name, phone, status, created_at
         FROM seller_submissions
         ORDER BY created_at DESC"
    );

    balas(200, ["success" => true, "data" => $stmt->fetchAll(PDO::FETCH_ASSOC)]);

} catch (PDOException $e) {
    balas(500, ["success" => false, "message" => "Terjadi kesalahan pada server."]);
}