<?php
// listings/list.php — PUBLIC catalog feed. Returns verified listings with owner_name, photos[], address, and contact_number ONLY when contact_consent=1. Params: max_price, gender.

require __DIR__ . '/../config/bootstrap.php';

$sql = "SELECT l.id, l.title, l.description, l.address, l.price, l.gender_policy, l.room_type, l.lat, l.lng,
        l.total_slots, l.total_slots - l.occupied AS available, l.updated_at,
        u.name AS owner_name,
        IF(l.contact_consent = 1, l.contact_number, NULL) AS contact_number,
        l.facebook_url, l.contact_email,
        (SELECT p.path FROM photos p WHERE p.listing_id = l.id ORDER BY p.id LIMIT 1) AS photo,
        (SELECT JSON_ARRAYAGG(p.path) FROM photos p WHERE p.listing_id = l.id ORDER BY p.id) AS photos
        FROM listings l JOIN users u ON u.id = l.owner_id
        WHERE l.status = 'verified'";
$params = [];
if (!empty($_GET['max_price'])) { $sql .= ' AND price <= ?'; $params[] = (float)$_GET['max_price']; }
if (!empty($_GET['gender']))    { $sql .= ' AND gender_policy = ?'; $params[] = (string)$_GET['gender']; }

$stmt = $pdo->prepare($sql . ' ORDER BY price');
$stmt->execute($params);
$rows = $stmt->fetchAll();
foreach ($rows as &$r) {
    $r['photos'] = $r['photos'] ? json_decode($r['photos'], true) : [];
}
echo json_encode($rows);
