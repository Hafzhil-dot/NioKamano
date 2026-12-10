<?php
// Konfigurasi database disimpan di api/config.local.php (jangan diunggah ke GitHub).
$localConfig = __DIR__ . "/config.local.php";
if (!is_file($localConfig)) {
    http_response_code(500);
    header("Content-Type: application/json; charset=UTF-8");
    echo json_encode([
        "success" => false,
        "message" => "Konfigurasi server belum dibuat. Salin config.local.example.php menjadi config.local.php."
    ], JSON_UNESCAPED_UNICODE);
    exit;
}
require $localConfig;

try {
    $pdo = new PDO(
        "mysql:host={$db_host};dbname={$db_name};charset=utf8mb4",
        $db_user,
        $db_pass,
        [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC]
    );
} catch (PDOException $e) {
    error_log("Koneksi database gagal: " . $e->getMessage());
    http_response_code(500);
    header("Content-Type: application/json; charset=UTF-8");
    echo json_encode(["success" => false, "message" => "Koneksi database gagal. Periksa konfigurasi server."], JSON_UNESCAPED_UNICODE);
    exit;
}
?>
