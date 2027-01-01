<?php
// reservations/decide.php — owner-only: approve or decline a pending reservation. Approve increments listings.occupied (slot taken); decline changes status only. Transaction + FOR UPDATE prevents double-approve races.

require __DIR__ . '/../config/bootstrap.php';
if ($_SERVER['REQUEST_METHOD'] !== 'POST') { http_response_code(405); exit; }
require __DIR__ . '/../middleware/csrf.php';
require __DIR__ . '/../lib/notify.php';
$allowed = ['owner'];
require __DIR__ . '/../middleware/role.php';

$id = (int)($input['reservation_id'] ?? 0);
$decision = $input['decision'] ?? '';
if (!in_array($decision, ['approve', 'decline'], true)) {
    http_response_code(422);
    exit(json_encode(['error' => 'decision must be approve or decline']));
}

$pdo->beginTransaction();
$stmt = $pdo->prepare('SELECT r.id, r.status, r.listing_id, r.student_id, l.owner_id, l.occupied, l.total_slots, l.title
        FROM reservations r JOIN listings l ON l.id = r.listing_id
        WHERE r.id = ? FOR UPDATE');
$stmt->execute([$id]);
$reservation = $stmt->fetch();
if (!$reservation || (int)$reservation['owner_id'] !== (int)$_SESSION['user_id']) {
    $pdo->rollBack();
    http_response_code(404);
    exit(json_encode(['error' => 'Not found']));
}
if ($reservation['status'] !== 'pending') {
    $pdo->rollBack();
    http_response_code(409);
    exit(json_encode(['error' => 'Reservation already decided']));
}

if ($decision === 'approve') {
    if ((int)$reservation['occupied'] >= (int)$reservation['total_slots']) {
        $pdo->rollBack();
        http_response_code(422);
        exit(json_encode(['error' => 'No slots available']));
    }
    $stmt = $pdo->prepare("UPDATE reservations SET status = 'approved' WHERE id = ?");
    $stmt->execute([$id]);
    $stmt = $pdo->prepare('UPDATE listings SET occupied = occupied + 1 WHERE id = ?');
    $stmt->execute([$reservation['listing_id']]);
    $pdo->commit();
    notify_user($pdo, (int)$reservation['student_id'], 'reservation_approved',
        'Your reservation for ' . $reservation['title'] . ' was approved', $id);
    echo json_encode(['message' => 'Approved']);
    exit;
}

$stmt = $pdo->prepare("UPDATE reservations SET status = 'declined' WHERE id = ?");
$stmt->execute([$id]);
$pdo->commit();
notify_user($pdo, (int)$reservation['student_id'], 'reservation_declined',
    'Your reservation for ' . $reservation['title'] . ' was declined', $id);
echo json_encode(['message' => 'Declined']);
