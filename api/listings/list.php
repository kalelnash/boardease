<?php
require __DIR__ . '/../config/bootstrap.php';

$sql = "SELECT id, title, description, price, gender_policy, lat, lng,
        total_slots, total_slots - occupied AS available, updated_at
        FROM listings WHERE status = 'verified'";
$params = [];
if (!empty($_GET['max_price'])) { $sql .= ' AND price <= ?'; $params[] = (float)$_GET['max_price']; }
if (!empty($_GET['gender']))    { $sql .= ' AND gender_policy = ?'; $params[] = (string)$_GET['gender']; }

$stmt = $pdo->prepare($sql . ' ORDER BY price');
$stmt->execute($params);
echo json_encode($stmt->fetchAll());
