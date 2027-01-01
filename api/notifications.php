<?php
// notifications.php — any logged-in user: GET returns unread count + latest 20,
// POST {id} marks one read, POST {all:true} marks all read.

require __DIR__ . '/config/bootstrap.php';
require __DIR__ . '/middleware/auth.php';

$uid = (int)$_SESSION['user_id'];

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $stmt = $pdo->prepare('SELECT COUNT(*) FROM notifications WHERE user_id = ? AND is_read = 0');
    $stmt->execute([$uid]);
    $unread = (int)$stmt->fetchColumn();

    $stmt = $pdo->prepare('SELECT id, type, message, is_read, created_at, reservation_id
            FROM notifications WHERE user_id = ? ORDER BY id DESC LIMIT 20');
    $stmt->execute([$uid]);
    echo json_encode(['unread' => $unread, 'items' => $stmt->fetchAll()]);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') { http_response_code(405); exit; }
require __DIR__ . '/middleware/csrf.php';

if (!empty($input['all'])) {
    $stmt = $pdo->prepare('UPDATE notifications SET is_read = 1 WHERE user_id = ? AND is_read = 0');
    $stmt->execute([$uid]);
} else {
    $id = (int)($input['id'] ?? 0);
    $stmt = $pdo->prepare('UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?');
    $stmt->execute([$id, $uid]);
}
echo json_encode(['ok' => true]);
