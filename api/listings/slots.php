<?php
// listings/slots.php — owner-only: walk-in / remove boarder. Adjusts occupied inside a transaction with FOR UPDATE; occupied can never go below 0 or above total_slots (also a DB CHECK).

require __DIR__ . '/../config/bootstrap.php';
if ($_SERVER['REQUEST_METHOD'] !== 'POST') { http_response_code(405); exit; }
require __DIR__ . '/../middleware/csrf.php';
$allowed = ['owner'];
require __DIR__ . '/../middleware/role.php';

$id = (int)($input['id'] ?? 0);
$action = $input['action'] ?? '';
if (!in_array($action, ['walkin', 'remove'], true)) {
    http_response_code(422);
    exit(json_encode(['error' => 'action must be walkin or remove']));
}

$pdo->beginTransaction();
$stmt = $pdo->prepare('SELECT occupied, total_slots FROM listings WHERE id = ? AND owner_id = ? FOR UPDATE');
$stmt->execute([$id, $_SESSION['user_id']]);
$listing = $stmt->fetch();
if (!$listing) {
    $pdo->rollBack();
    http_response_code(404);
    exit(json_encode(['error' => 'Not found']));
}

$occupied = (int)$listing['occupied'];
$total = (int)$listing['total_slots'];
$new = $action === 'walkin' ? $occupied + 1 : $occupied - 1;
if ($new < 0 || $new > $total) {
    $pdo->rollBack();
    http_response_code(422);
    exit(json_encode(['error' => 'No slots available', 'occupied' => $occupied, 'total_slots' => $total]));
}

$stmt = $pdo->prepare('UPDATE listings SET occupied = ? WHERE id = ?');
$stmt->execute([$new, $id]);
$pdo->commit();

echo json_encode(['occupied' => $new, 'total_slots' => $total, 'available' => $total - $new]);
