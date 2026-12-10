<?php
require_once __DIR__ . "/config.php";
require_once __DIR__ . "/auth-helper.php";

wajibPost();

$email    = strtolower(trim($_POST["email"] ?? ""));
$password = $_POST["password"] ?? "";

try {
    $stmt = $pdo->prepare("SELECT id, nama, email, password_hash, role FROM users WHERE email = :email");
    $stmt->execute([":email" => $email]);
    $user = $stmt->fetch(PDO::FETCH_ASSOC);

    // Pesan sama untuk email salah maupun password salah (tidak membocorkan info)
    if (!$user || !password_verify($password, $user["password_hash"])) {
        balas(401, ["success" => false, "message" => "Email atau password salah."]);
    }

    session_regenerate_id(true);   // cegah session fixation
    $_SESSION["user"] = [
        "id"    => $user["id"],
        "nama"  => $user["nama"],
        "email" => $user["email"],
        "role"  => $user["role"],
    ];

    balas(200, ["success" => true, "message" => "Login berhasil.", "role" => $user["role"]]);

} catch (PDOException $e) {
    balas(500, ["success" => false, "message" => "Terjadi kesalahan pada server."]);
}