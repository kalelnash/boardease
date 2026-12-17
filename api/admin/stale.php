<?php
require __DIR__ . '/../config/bootstrap.php';
$allowed = ['admin'];
require __DIR__ . '/../middleware/role.php';

$stmt = $pdo->query("SELECT l.id, l.title, l.status, l.updated_at,
        u.name AS owner_name, u.email AS owner_email
        FROM listings l JOIN users u ON u.id = l.owner_id
        WHERE l.updated_at < NOW() - INTERVAL 14 DAY
        ORDER BY l.updated_at");
echo json_encode($stmt->fetchAll());
