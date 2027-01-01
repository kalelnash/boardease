<?php
// listings/create.php — owner-only: create a listing. Starts as status=pending until an admin verifies it.

require __DIR__ . '/../config/bootstrap.php';
if ($_SERVER['REQUEST_METHOD'] !== 'POST') { http_response_code(405); exit; }
require __DIR__ . '/../middleware/csrf.php';
$allowed = ['owner'];
require __DIR__ . '/../middleware/role.php';

$title = trim((string)($input['title'] ?? ''));
$description = trim((string)($input['description'] ?? ''));
$directions = trim((string)($input['directions'] ?? '')) ?: null;
$price = $input['price'] ?? null;
$gender = $input['gender_policy'] ?? '';
$lat = $input['lat'] ?? null;
$lng = $input['lng'] ?? null;
$total = $input['total_slots'] ?? null;

if ($title === '' || $description === '' || !is_numeric($price) || (float)$price <= 0
    || !in_array($gender, ['male', 'female', 'mixed'], true)
    || !is_numeric($lat) || !is_numeric($lng)
    || (float)$lat < -90 || (float)$lat > 90 || (float)$lng < -180 || (float)$lng > 180
    || !is_numeric($total) || (int)$total < 1) {
    http_response_code(422);
    exit(json_encode(['error' => 'Check title, description, price, gender_policy, lat, lng, total_slots']));
}

require __DIR__ . '/_fields.php';
$extra = listing_detail_fields($input);
if (!$extra['ok']) {
    http_response_code(422);
    exit(json_encode(['error' => $extra['error']]));
}

$cols = ['owner_id', 'title', 'description', 'directions', 'price', 'gender_policy', 'lat', 'lng', 'total_slots', 'occupied', 'status'];
$vals = [$_SESSION['user_id'], $title, $description, $directions, (float)$price, $gender, (float)$lat, (float)$lng, (int)$total, 0, 'pending'];
foreach ($extra['fields'] as $k => $v) { $cols[] = $k; $vals[] = $v; }

$stmt = $pdo->prepare('INSERT INTO listings (' . implode(', ', $cols) . ') VALUES (' . implode(', ', array_fill(0, count($cols), '?')) . ')');
$stmt->execute($vals);

http_response_code(201);
echo json_encode(['id' => (int)$pdo->lastInsertId()]);
