<?php
require __DIR__ . '/../config/bootstrap.php';

$sql = "SELECT l.id, l.title, l.description, l.address, l.price, l.gender_policy, l.lat, l.lng,
        l.total_slots, l.total_slots - l.occupied AS available, l.updated_at,
        u.name AS owner_name,
        IF(l.contact_consent = 1, l.contact_number, NULL) AS contact_number,
        (SELECT p.path FROM photos p WHERE p.listing_id = l.id ORDER BY p.id LIMIT 1) AS photo
        FROM listings l JOIN users u ON u.id = l.owner_id
        WHERE l.status = 'verified'";
$params = [];
if (!empty($_GET['max_price'])) { $sql .= ' AND price <= ?'; $params[] = (float)$_GET['max_price']; }
if (!empty($_GET['gender']))    { $sql .= ' AND gender_policy = ?'; $params[] = (string)$_GET['gender']; }

$stmt = $pdo->prepare($sql . ' ORDER BY price');
$stmt->execute($params);
echo json_encode($stmt->fetchAll());
