<?php
// admin/verify.php — admin-only POST: mark a pending listing verified (makes it public).

require __DIR__ . '/../config/bootstrap.php';
if ($_SERVER['REQUEST_METHOD'] !== 'POST') { http_response_code(405); exit; }
require __DIR__ . '/../middleware/csrf.php';
$allowed = ['admin'];
require __DIR__ . '/../middleware/role.php';

$id = (int)($input['listing_id'] ?? 0);
$stmt = $pdo->prepare('SELECT id FROM listings WHERE id = ?');
$stmt->execute([$id]);
if (!$stmt->fetch()) {
    http_response_code(404);
    exit(json_encode(['error' => 'Not found']));
}
$stmt = $pdo->prepare("UPDATE listings SET status = 'verified' WHERE id = ?");
$stmt->execute([$id]);
echo json_encode(['message' => 'Verified']);
