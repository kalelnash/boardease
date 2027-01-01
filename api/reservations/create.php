<?php
// reservations/create.php — a logged-in STUDENT requests a slot at a listing.
// Flow: CSRF → student role → transaction → verify listing is live & has room
// → reject duplicates → insert a 'pending' reservation.
// NOTE: occupied is NOT incremented here — that only happens when the owner
// approves (decide.php). Pending requests don't take a slot.
require __DIR__ . '/../config/bootstrap.php';
if ($_SERVER['REQUEST_METHOD'] !== 'POST') { http_response_code(405); exit; }
require __DIR__ . '/../middleware/csrf.php';
require __DIR__ . '/../lib/notify.php';
$allowed = ['student']; // owners cannot reserve (they'd be reserving themselves)
require __DIR__ . '/../middleware/role.php';

$listing_id = (int)($input['listing_id'] ?? 0);

// Optional move-in date (YYYY-MM-DD, not in the past) and duration in months.
$move_in = trim((string)($input['move_in_date'] ?? ''));
$duration_raw = $input['duration_months'] ?? null;
$move_in_sql = null;
$duration_sql = null;
if ($move_in !== '') {
    $d = DateTime::createFromFormat('Y-m-d', $move_in);
    if (!$d || $d->format('Y-m-d') !== $move_in || $move_in < date('Y-m-d')) {
        http_response_code(422);
        exit(json_encode(['error' => 'Check move_in_date']));
    }
    $move_in_sql = $move_in;
}
if ($duration_raw !== null && $duration_raw !== '') {
    $duration = filter_var($duration_raw, FILTER_VALIDATE_INT);
    if ($duration === false || $duration < 1 || $duration > 24) {
        http_response_code(422);
        exit(json_encode(['error' => 'Check duration_months']));
    }
    $duration_sql = $duration;
}

$pdo->beginTransaction();
// Lock the listing row so two students can't grab the last slot at once.
$stmt = $pdo->prepare("SELECT id, occupied, total_slots FROM listings WHERE id = ? AND status = 'verified' FOR UPDATE");
$stmt->execute([$listing_id]);
$listing = $stmt->fetch();
if (!$listing) {
    $pdo->rollBack();
    http_response_code(404);
    exit(json_encode(['error' => 'Listing not available']));
}

// One ACTIVE reservation per student per listing: block if they already have
// a 'pending' request waiting OR an 'approved' booking. Declined/cancelled
// reservations don't block — the student may re-apply.
$stmt = $pdo->prepare("SELECT id FROM reservations WHERE listing_id = ? AND student_id = ? AND status IN ('pending', 'approved')");
$stmt->execute([$listing_id, $_SESSION['user_id']]);
if ($stmt->fetch()) {
    $pdo->rollBack();
    http_response_code(409);
    exit(json_encode(['error' => 'You already have an active reservation for this listing']));
}

if ((int)$listing['occupied'] >= (int)$listing['total_slots']) {
    $pdo->rollBack();
    http_response_code(422);
    exit(json_encode(['error' => 'No slots available']));
}

$stmt = $pdo->prepare('INSERT INTO reservations (listing_id, student_id, status, move_in_date, duration_months) VALUES (?, ?, ?, ?, ?)');
$stmt->execute([$listing_id, $_SESSION['user_id'], 'pending', $move_in_sql, $duration_sql]);
$reservation_id = (int)$pdo->lastInsertId();
$pdo->commit();

// Notify the owner about the new request.
$stmt = $pdo->prepare('SELECT l.title, l.owner_id, u.name AS student_name FROM listings l JOIN users u ON u.id = ? WHERE l.id = ?');
$stmt->execute([$_SESSION['user_id'], $listing_id]);
$row = $stmt->fetch();
if ($row) {
    $message = $row['student_name'] . ' requested ' . $row['title'];
    if ($move_in_sql) { $message .= ' · move-in ' . date('M j, Y', strtotime($move_in_sql)); }
    notify_user($pdo, (int)$row['owner_id'], 'reservation_request', $message, $reservation_id);
}

http_response_code(201);
echo json_encode(['id' => $reservation_id]);
