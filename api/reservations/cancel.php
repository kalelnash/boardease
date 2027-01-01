<?php
// reservations/cancel.php — student-only: cancel own pending/approved reservation. Frees the slot (occupied-1) ONLY if it was approved.

require __DIR__ . '/../config/bootstrap.php';
if ($_SERVER['REQUEST_METHOD'] !== 'POST') { http_response_code(405); exit; }
require __DIR__ . '/../middleware/csrf.php';
require __DIR__ . '/../lib/notify.php';
$allowed = ['student'];
require __DIR__ . '/../middleware/role.php';

$id = (int)($input['reservation_id'] ?? 0);

$pdo->beginTransaction();
$stmt = $pdo->prepare('SELECT r.id, r.status, r.listing_id, l.owner_id, l.title, u.name AS student_name
        FROM reservations r
        JOIN listings l ON l.id = r.listing_id
        JOIN users u ON u.id = r.student_id
        WHERE r.id = ? AND r.student_id = ? FOR UPDATE');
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

// Let the owner know a request/booking went away.
notify_user($pdo, (int)$reservation['owner_id'], 'reservation_cancelled',
    $reservation['student_name'] . ' cancelled their reservation for ' . $reservation['title'], $id);

echo json_encode(['message' => 'Cancelled']);
