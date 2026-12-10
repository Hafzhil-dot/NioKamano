<?php

header("Content-Type: application/json; charset=UTF-8");

require_once __DIR__ . "/config.php";

try {

    $query = "SELECT * FROM cars ORDER BY id DESC";

    $stmt = $pdo->prepare($query);
    $stmt->execute();

    $cars = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode([
        "success" => true,
        "message" => "Data mobil berhasil diambil",
        "total" => count($cars),
        "data" => $cars
    ], JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE);

} catch (PDOException $e) {

    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => "Gagal mengambil data mobil",
    ], JSON_PRETTY_PRINT);

}

?>
