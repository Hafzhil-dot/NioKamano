<?php

session_start();

function balas($kode, $data) {
    http_response_code($kode);
    header("Content-Type: application/json; charset=UTF-8");
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}

function wajibPost() {
    if ($_SERVER["REQUEST_METHOD"] !== "POST") {
        balas(405, ["success" => false, "message" => "Metode tidak diizinkan."]);
    }
}

function wajibLogin() {
    if (empty($_SESSION["user"])) {
        balas(401, ["success" => false, "message" => "Silakan login terlebih dahulu."]);
    }
}

function wajibAdmin() {
    wajibLogin();
    if ($_SESSION["user"]["role"] !== "admin") {
        balas(403, ["success" => false, "message" => "Akses ditolak."]);
    }
}