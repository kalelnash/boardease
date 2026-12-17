<?php
require __DIR__ . '/../config/bootstrap.php';
$allowed = ['admin'];
require __DIR__ . '/../middleware/role.php';

$stmt = $pdo->query("SELECT l.id, l.title, l.price, l.gender_policy, l.total_slots, l.occupied, l.updated_at,
        u.name AS owner_name, u.email AS owner_email
        FROM listings l JOIN users u ON u.id = l.owner_id
        WHERE l.status = 'pending' ORDER BY l.id");
echo json_encode($stmt->fetchAll());
