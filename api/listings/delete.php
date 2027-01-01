<?php
// listings/delete.php — owner-only: delete a listing. Blocked while it has reservations. Also deletes photo rows + files.

require __DIR__ . '/../config/bootstrap.php';
if ($_SERVER['REQUEST_METHOD'] !== 'POST') { http_response_code(405); exit; }
require __DIR__ . '/../middleware/csrf.php';
$allowed = ['owner'];
require __DIR__ . '/../middleware/role.php';

$id = (int)($input['id'] ?? 0);
$stmt = $pdo->prepare('SELECT id FROM listings WHERE id = ? AND owner_id = ?');
$stmt->execute([$id, $_SESSION['user_id']]);
if (!$stmt->fetch()) {
    http_response_code(404);
    exit(json_encode(['error' => 'Not found']));
}

$stmt = $pdo->prepare('SELECT COUNT(*) FROM reservations WHERE listing_id = ?');
$stmt->execute([$id]);
if ((int)$stmt->fetchColumn() > 0) {
    http_response_code(422);
    exit(json_encode(['error' => 'Cannot delete a listing that has reservations']));
}

$photos = $pdo->prepare('SELECT path FROM photos WHERE listing_id = ?');
$photos->execute([$id]);
$paths = $photos->fetchAll(PDO::FETCH_COLUMN);

$stmt = $pdo->prepare('DELETE FROM listings WHERE id = ?');
$stmt->execute([$id]);

foreach ($paths as $path) {
    $file = __DIR__ . '/../uploads/' . basename($path);
    if (is_file($file)) {
        unlink($file);
    }
}

echo json_encode(['message' => 'Deleted']);
