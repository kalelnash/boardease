<?php
// favorites.php — logged-in users only. GET returns my favorited listing_ids; POST {listing_id, favorite} toggles. Guests get 403 and the frontend falls back to localStorage.

require __DIR__ . '/config/bootstrap.php';
$allowed = ['student', 'owner', 'admin'];
require __DIR__ . '/middleware/role.php';

$uid = (int)$_SESSION['user_id'];

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $stmt = $pdo->prepare('SELECT listing_id FROM favorites WHERE user_id = ?');
    $stmt->execute([$uid]);
    echo json_encode(array_map('intval', $stmt->fetchAll(PDO::FETCH_COLUMN)));
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') { http_response_code(405); exit; }
require __DIR__ . '/middleware/csrf.php';

$listingId = (int)($input['listing_id'] ?? 0);
$favorite = !empty($input['favorite']);
if ($listingId <= 0) { http_response_code(422); exit(json_encode(['error' => 'Check listing_id'])); }

$stmt = $pdo->prepare('SELECT id FROM listings WHERE id = ?');
$stmt->execute([$listingId]);
if (!$stmt->fetch()) { http_response_code(404); exit(json_encode(['error' => 'Not found'])); }

if ($favorite) {
    $stmt = $pdo->prepare('INSERT IGNORE INTO favorites (user_id, listing_id) VALUES (?, ?)');
    $stmt->execute([$uid, $listingId]);
} else {
    $stmt = $pdo->prepare('DELETE FROM favorites WHERE user_id = ? AND listing_id = ?');
    $stmt->execute([$uid, $listingId]);
}
echo json_encode(['ok' => true, 'favorite' => $favorite]);
