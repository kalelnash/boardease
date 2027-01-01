<?php
// listings/search.php — PUBLIC live-search for the hero bar.
// Verified listings only. Params: q (title/address/room_type), max_price, gender, limit (max 8).
// Returns card fields + first photo. No owner contact data.

require __DIR__ . '/../config/bootstrap.php';

$q = trim((string)($_GET['q'] ?? ''));
$limit = min(8, max(1, (int)($_GET['limit'] ?? 8)));

$sql = "SELECT l.id, l.title, l.address, l.price, l.gender_policy, l.room_type,
        l.total_slots, l.total_slots - l.occupied AS available, l.updated_at,
        (SELECT p.path FROM photos p WHERE p.listing_id = l.id ORDER BY p.id LIMIT 1) AS photo
        FROM listings l
        WHERE l.status = 'verified'";
$params = [];

if ($q !== '') {
    $like = '%' . $q . '%';
    $sql .= ' AND (l.title LIKE ? OR l.address LIKE ? OR l.room_type LIKE ?)';
    $params[] = $like;
    $params[] = $like;
    $params[] = $like;
}
if (!empty($_GET['max_price'])) { $sql .= ' AND l.price <= ?'; $params[] = (float)$_GET['max_price']; }
if (!empty($_GET['gender']))    { $sql .= ' AND l.gender_policy = ?'; $params[] = (string)$_GET['gender']; }

$stmt = $pdo->prepare($sql . ' ORDER BY l.id DESC LIMIT ' . $limit);
$stmt->execute($params);
echo json_encode($stmt->fetchAll());
