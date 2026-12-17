<?php
require __DIR__ . '/../config/bootstrap.php';
if ($_SERVER['REQUEST_METHOD'] !== 'POST') { http_response_code(405); exit; }
require __DIR__ . '/../middleware/csrf.php';
$allowed = ['student'];
require __DIR__ . '/../middleware/role.php';

$listing_id = (int)($input['listing_id'] ?? 0);

$pdo->beginTransaction();
$stmt = $pdo->prepare("SELECT id, occupied, total_slots FROM listings WHERE id = ? AND status = 'verified' FOR UPDATE");
$stmt->execute([$listing_id]);
$listing = $stmt->fetch();
if (!$listing) {
    $pdo->rollBack();
    http_response_code(404);
    exit(json_encode(['error' => 'Listing not available']));
}

$stmt = $pdo->prepare("SELECT id FROM reservations WHERE listing_id = ? AND student_id = ? AND status = 'pending'");
$stmt->execute([$listing_id, $_SESSION['user_id']]);
if ($stmt->fetch()) {
    $pdo->rollBack();
    http_response_code(409);
    exit(json_encode(['error' => 'You already have a pending reservation for this listing']));
}

if ((int)$listing['occupied'] >= (int)$listing['total_slots']) {
    $pdo->rollBack();
    http_response_code(422);
    exit(json_encode(['error' => 'No slots available']));
}

$stmt = $pdo->prepare("INSERT INTO reservations (listing_id, student_id, status) VALUES (?, ?, 'pending')");
$stmt->execute([$listing_id, $_SESSION['user_id']]);
$reservation_id = (int)$pdo->lastInsertId();
$pdo->commit();

http_response_code(201);
echo json_encode(['id' => $reservation_id]);
