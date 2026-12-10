<?php
require_once __DIR__ . "/config.php";
require_once __DIR__ . "/auth-helper.php";

wajibAdmin();

$jenis = $_GET["jenis"] ?? "";

try {

    // 1. Mobil terjual terbanyak, 3 bulan terakhir
    if ($jenis === "terbanyak") {
        $stmt = $pdo->query(
            "SELECT brand, model, COUNT(*) AS unit, SUM(harga) AS omzet
             FROM sales
             WHERE tanggal_jual >= DATE_SUB(CURDATE(), INTERVAL 3 MONTH)
             GROUP BY brand, model
             ORDER BY unit DESC, omzet DESC
             LIMIT 10"
        );
        balas(200, ["success" => true, "data" => $stmt->fetchAll(PDO::FETCH_ASSOC)]);
    }

    // 2. Merek terlaris, 1 tahun terakhir
    if ($jenis === "merek") {
        $stmt = $pdo->query(
            "SELECT brand, COUNT(*) AS unit, SUM(harga) AS omzet
             FROM sales
             WHERE tanggal_jual >= DATE_SUB(CURDATE(), INTERVAL 1 YEAR)
             GROUP BY brand
             ORDER BY unit DESC, omzet DESC"
        );
        balas(200, ["success" => true, "data" => $stmt->fetchAll(PDO::FETCH_ASSOC)]);
    }

    // 3. Marketing berprestasi, 1 tahun terakhir
    if ($jenis === "marketing") {
        $stmt = $pdo->query(
            "SELECT m.id, m.nama, COUNT(s.id) AS unit, COALESCE(SUM(s.harga), 0) AS omzet
             FROM marketing m
             LEFT JOIN sales s
                    ON s.marketing_id = m.id
                   AND s.tanggal_jual >= DATE_SUB(CURDATE(), INTERVAL 1 YEAR)
             WHERE m.status = 'aktif'
             GROUP BY m.id, m.nama
             ORDER BY unit DESC, omzet DESC"
        );
        balas(200, ["success" => true, "data" => $stmt->fetchAll(PDO::FETCH_ASSOC)]);
    }

    // 4. Reward marketing terbaik (presensi + penjualan + review)
    if ($jenis === "reward") {

        // Periode: default 1 tahun terakhir, bisa diganti ?mulai=2026-01-01&akhir=2026-12-31
        $mulai = $_GET["mulai"] ?? date("Y-m-d", strtotime("-1 year"));
        $akhir = $_GET["akhir"] ?? date("Y-m-d");

        $valid = "/^\d{4}-\d{2}-\d{2}$/";
        if (!preg_match($valid, $mulai) || !preg_match($valid, $akhir)) {
            balas(422, ["success" => false, "message" => "Format tanggal harus YYYY-MM-DD."]);
        }

        $sql = "SELECT m.id, m.nama,
                  (SELECT COUNT(*) FROM sales s
                    WHERE s.marketing_id = m.id AND s.tanggal_jual BETWEEN ? AND ?) AS unit,
                  (SELECT COUNT(*) FROM presensi p
                    WHERE p.marketing_id = m.id AND p.status = 'hadir' AND p.tanggal BETWEEN ? AND ?) AS hadir,
                  (SELECT COUNT(*) FROM presensi p
                    WHERE p.marketing_id = m.id AND p.tanggal BETWEEN ? AND ?) AS total_hari,
                  (SELECT AVG(r.rating) FROM reviews r
                    WHERE r.marketing_id = m.id AND DATE(r.created_at) BETWEEN ? AND ?) AS rating
                FROM marketing m
                WHERE m.status = 'aktif'";

        $p = [$mulai, $akhir];
        $stmt = $pdo->prepare($sql);
        $stmt->execute(array_merge($p, $p, $p, $p));
        $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);

        // Bobot penilaian (total 100)
        $B_JUAL = 50; $B_HADIR = 30; $B_REVIEW = 20;

        $maxUnit = 0;
        foreach ($rows as $r) { $maxUnit = max($maxUnit, (int) $r["unit"]); }

        foreach ($rows as &$r) {
            $skorJual   = $maxUnit > 0 ? ((int) $r["unit"] / $maxUnit) * $B_JUAL : 0;
            $persenHadir = (int) $r["total_hari"] > 0 ? ((int) $r["hadir"] / (int) $r["total_hari"]) : 0;
            $skorHadir  = $persenHadir * $B_HADIR;
            $rating     = $r["rating"] !== null ? (float) $r["rating"] : 0;
            $skorReview = ($rating / 5) * $B_REVIEW;

            $r["persen_hadir"] = round($persenHadir * 100, 1);
            $r["rating"]       = $r["rating"] !== null ? round($rating, 2) : null;
            $r["skor_jual"]    = round($skorJual, 1);
            $r["skor_hadir"]   = round($skorHadir, 1);
            $r["skor_review"]  = round($skorReview, 1);
            $r["skor_total"]   = round($skorJual + $skorHadir + $skorReview, 1);
        }
        unset($r);

        usort($rows, function ($a, $b) { return $b["skor_total"] <=> $a["skor_total"]; });
        foreach ($rows as $i => &$r) { $r["peringkat"] = $i + 1; }
        unset($r);

        balas(200, [
            "success" => true,
            "periode" => ["mulai" => $mulai, "akhir" => $akhir],
            "bobot"   => ["penjualan" => $B_JUAL, "presensi" => $B_HADIR, "review" => $B_REVIEW],
            "data"    => $rows
        ]);
    }

    balas(400, ["success" => false, "message" => "Jenis laporan tidak dikenal."]);

} catch (PDOException $e) {
    balas(500, ["success" => false, "message" => "Terjadi kesalahan pada server."]);
}