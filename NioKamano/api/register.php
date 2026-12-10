<?php
require_once __DIR__ . "/config.php";
require_once __DIR__ . "/auth-helper.php";

wajibPost();

$nama     = trim($_POST["nama"] ?? "");
$email    = strtolower(trim($_POST["email"] ?? ""));
$password = $_POST["password"] ?? "";

if ($nama === "" || $email === "" || $password === "") {
    balas(422, ["success" => false, "message" => "Semua kolom wajib diisi."]);
}
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    balas(422, ["success" => false, "message" => "Format email tidak valid."]);
}
if (strlen($password) < 8) {
    balas(422, ["success" => false, "message" => "Password minimal 8 karakter."]);
}
if (mb_strlen($nama) > 100 || mb_strlen($email) > 150) {
    balas(422, ["success" => false, "message" => "Isian terlalu panjang."]);
}

try {
    $cek = $pdo->prepare("SELECT id FROM users WHERE email = :email");
    $cek->execute([":email" => $email]);
    if ($cek->fetch()) {
        balas(409, ["success" => false, "message" => "Email sudah terdaftar."]);
    }

    // Pendaftar umum SELALU role 'user'. Admin tidak bisa dibuat dari sini.
    $stmt = $pdo->prepare(
        "INSERT INTO users (nama, email, password_hash, role)
         VALUES (:nama, :email, :hash, 'user')"
    );
    $stmt->execute([
        ":nama"  => $nama,
        ":email" => $email,
        ":hash"  => password_hash($password, PASSWORD_DEFAULT),
    ]);

    balas(200, ["success" => true, "message" => "Pendaftaran berhasil. Silakan login."]);

} catch (PDOException $e) {
    balas(500, ["success" => false, "message" => "Terjadi kesalahan pada server."]);
}