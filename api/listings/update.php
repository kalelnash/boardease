<?php
require __DIR__ . '/../config/bootstrap.php';
if ($_SERVER['REQUEST_METHOD'] !== 'POST') { http_response_code(405); exit; }
require __DIR__ . '/../middleware/csrf.php';
$allowed = ['owner'];
require __DIR__ . '/../middleware/role.php';

$id = (int)($input['id'] ?? 0);
$stmt = $pdo->prepare('SELECT * FROM listings WHERE id = ?');
$stmt->execute([$id]);
$listing = $stmt->fetch();
if (!$listing || (int)$listing['owner_id'] !== (int)$_SESSION['user_id']) {
    http_response_code(404);
    exit(json_encode(['error' => 'Not found']));
}

$clean = [];
foreach (['title', 'description'] as $f) {
    if (!array_key_exists($f, $input)) continue;
    $v = trim((string)$input[$f]);
    if ($v === '') {
        http_response_code(422);
        exit(json_encode(['error' => "Check $f"]));
    }
    $clean[$f] = $v;
}
if (array_key_exists('directions', $input)) {
    $clean['directions'] = trim((string)$input['directions']) ?: null;
}
if (array_key_exists('price', $input)) {
    $v = (float)$input['price'];
    if ($v <= 0) { http_response_code(422); exit(json_encode(['error' => 'Check price'])); }
    $clean['price'] = $v;
}
if (array_key_exists('gender_policy', $input)) {
    if (!in_array($input['gender_policy'], ['male', 'female', 'mixed'], true)) {
        http_response_code(422);
        exit(json_encode(['error' => 'Check gender_policy']));
    }
    $clean['gender_policy'] = $input['gender_policy'];
}
foreach (['lat' => [-90, 90], 'lng' => [-180, 180]] as $f => [$min, $max]) {
    if (!array_key_exists($f, $input)) continue;
    $v = (float)$input[$f];
    if ($v < $min || $v > $max) {
        http_response_code(422);
        exit(json_encode(['error' => "Check $f"]));
    }
    $clean[$f] = $v;
}
if (array_key_exists('total_slots', $input)) {
    $v = (int)$input['total_slots'];
    if ($v < 1 || $v < (int)$listing['occupied']) {
        http_response_code(422);
        exit(json_encode(['error' => 'Check total_slots']));
    }
    $clean['total_slots'] = $v;
}

if (!$clean) {
    echo json_encode($listing);
    exit;
}

$pdo->beginTransaction();
$stmt = $pdo->prepare('SELECT * FROM listings WHERE id = ? FOR UPDATE');
$stmt->execute([$id]);
$listing = $stmt->fetch();

if (isset($clean['total_slots']) && $clean['total_slots'] < (int)$listing['occupied']) {
    $pdo->rollBack();
    http_response_code(422);
    exit(json_encode(['error' => 'Check total_slots']));
}

$unverify = $listing['status'] === 'verified'
    && ((isset($clean['title']) && $clean['title'] !== $listing['title'])
        || (isset($clean['description']) && $clean['description'] !== $listing['description'])
        || (isset($clean['directions']) && $clean['directions'] !== $listing['directions'])
        || (isset($clean['lat']) && $clean['lat'] !== (float)$listing['lat'])
        || (isset($clean['lng']) && $clean['lng'] !== (float)$listing['lng']));

$sets = [];
$params = [];
foreach ($clean as $k => $v) { $sets[] = "$k = ?"; $params[] = $v; }
if ($unverify) { $sets[] = "status = 'pending'"; }
$params[] = $id;
$stmt = $pdo->prepare('UPDATE listings SET ' . implode(', ', $sets) . ' WHERE id = ?');
$stmt->execute($params);
$pdo->commit();

echo json_encode(['message' => 'Updated', 'status' => $unverify ? 'pending' : $listing['status']]);
