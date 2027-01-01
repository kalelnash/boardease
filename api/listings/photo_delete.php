<?php
// listings/photo_delete.php — owner-only: delete one photo (row + file). Ownership verified via JOIN on listings.owner_id.

require __DIR__ . '/../config/bootstrap.php';
if ($_SERVER['REQUEST_METHOD'] !== 'POST') { http_response_code(405); exit; }
require __DIR__ . '/../middleware/csrf.php';
$allowed = ['owner'];
require __DIR__ . '/../middleware/role.php';

$photoId = (int)($input['photo_id'] ?? 0);
$stmt = $pdo->prepare('SELECT p.id, p.path, p.listing_id FROM photos p
    JOIN listings l ON l.id = p.listing_id
    WHERE p.id = ? AND l.owner_id = ?');
$stmt->execute([$photoId, $_SESSION['user_id']]);
$photo = $stmt->fetch();
if (!$photo) {
    http_response_code(404);
    exit(json_encode(['error' => 'Not found']));
}

$stmt = $pdo->prepare('DELETE FROM photos WHERE id = ?');
$stmt->execute([$photoId]);

$file = __DIR__ . '/../uploads/' . basename($photo['path']);
if (is_file($file)) {
    unlink($file);
}

echo json_encode(['message' => 'Photo deleted']);
