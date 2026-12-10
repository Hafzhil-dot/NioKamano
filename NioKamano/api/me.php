<?php
require_once __DIR__ . "/auth-helper.php";

if (empty($_SESSION["user"])) {
    balas(200, ["loggedIn" => false]);
}
balas(200, ["loggedIn" => true, "user" => $_SESSION["user"]]);