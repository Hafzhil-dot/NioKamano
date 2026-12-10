<?php

error_reporting(E_ALL);
ini_set('display_errors', 1);

echo "Pengujian PHP dimulai...<br>";

require_once __DIR__ . "/config.php";

echo "File config.php berhasil dipanggil!<br>";

if (isset($pdo)) {
    echo "Koneksi database NioKamano berhasil!";
} else {
    echo "Koneksi database belum tersedia.";
}

?>
