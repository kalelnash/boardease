<?php
require __DIR__ . '/../config/bootstrap.php';
if ($_SERVER['REQUEST_METHOD'] !== 'POST') { http_response_code(405); exit; }
require __DIR__ . '/../middleware/csrf.php';
$allowed = ['student'];
require __DIR__ . '/../middleware/role.php';

$id = (int)($input['reservation_id'] ?? 0);

$pdo->beginTransaction();
$stmt = $pdo->prepare('SELECT id, status, listing_id FROM reservations WHERE id = ? AND student_id = ? FOR UPDATE');
$stmt->execute([$id, $_SESSION['user_id']]);
$reservation = $stmt->fetch();
if (!$reservation) {
    $pdo->rollBack();
    http_response_code(404);
    exit(json_encode(['error' => 'Not found']));
}
if (!in_array($reservation['status'], ['pending', 'approved'], true)) {
    $pdo->rollBack();
    http_response_code(422);
    exit(json_encode(['error' => 'Reservation cannot be cancelled']));
}

$stmt = $pdo->prepare("UPDATE reservations SET status = 'cancelled' WHERE id = ?");
$stmt->execute([$id]);

if ($reservation['status'] === 'approved') {
    $stmt = $pdo->prepare('SELECT occupied FROM listings WHERE id = ? FOR UPDATE');
    $stmt->execute([$reservation['listing_id']]);
    $occupied = (int)$stmt->fetch()['occupied'];
    $stmt = $pdo->prepare('UPDATE listings SET occupied = ? WHERE id = ?');
    $stmt->execute([max(0, $occupied - 1), $reservation['listing_id']]);
}
$pdo->commit();

echo json_encode(['message' => 'Cancelled']);
