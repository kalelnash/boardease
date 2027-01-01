<?php
// admin/stale.php — admin-only: verified listings not updated in 14+ days (updated_at auto-resets on any listing write).

require __DIR__ . '/../config/bootstrap.php';
$allowed = ['admin'];
require __DIR__ . '/../middleware/role.php';

$stmt = $pdo->query("SELECT l.id, l.title, l.price, l.status, l.updated_at,
        (SELECT p.path FROM photos p WHERE p.listing_id = l.id ORDER BY p.id LIMIT 1) AS photo,
        u.name AS owner_name, u.email AS owner_email
        FROM listings l JOIN users u ON u.id = l.owner_id
        WHERE l.updated_at < NOW() - INTERVAL 14 DAY
        ORDER BY l.updated_at");
echo json_encode($stmt->fetchAll());
