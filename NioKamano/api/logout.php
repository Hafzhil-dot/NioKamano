<?php
require_once __DIR__ . "/auth-helper.php";

$_SESSION = [];
session_destroy();

balas(200, ["success" => true, "message" => "Anda sudah logout."]);