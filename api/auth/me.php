<?php
// auth/me.php — return the logged-in user profile + CSRF token. The frontend calls this on every page load to restore session state.

require __DIR__ . '/../config/bootstrap.php';
require __DIR__ . '/../middleware/auth.php';

$stmt = $pdo->prepare('SELECT id, name, email, role FROM users WHERE id = ?');
$stmt->execute([$_SESSION['user_id']]);
$user = $stmt->fetch();

if (!$user) {
    http_response_code(401);
    exit(json_encode(['error' => 'Please log in']));
}

echo json_encode($user + ['csrf' => $_SESSION['csrf']]);
