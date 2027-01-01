<?php
// admin/reject.php — admin-only POST: mark a listing rejected. Refuses to re-reject an already rejected listing.

require __DIR__ . '/../config/bootstrap.php';
if ($_SERVER['REQUEST_METHOD'] !== 'POST') { http_response_code(405); exit; }
require __DIR__ . '/../middleware/csrf.php';
$allowed = ['admin'];
require __DIR__ . '/../middleware/role.php';

$id = (int)($input['listing_id'] ?? 0);
$stmt = $pdo->prepare('SELECT id, status FROM listings WHERE id = ?');
$stmt->execute([$id]);
$listing = $stmt->fetch();
if (!$listing) {
    http_response_code(404);
    exit(json_encode(['error' => 'Not found']));
}
if ($listing['status'] === 'rejected') {
    http_response_code(422);
    exit(json_encode(['error' => 'Already rejected']));
}
$stmt = $pdo->prepare("UPDATE listings SET status = 'rejected' WHERE id = ?");
$stmt->execute([$id]);
echo json_encode(['message' => 'Rejected']);
