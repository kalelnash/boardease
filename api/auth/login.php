<?php
require __DIR__ . '/../config/bootstrap.php';
if ($_SERVER['REQUEST_METHOD'] !== 'POST') { http_response_code(405); exit; }

$stmt = $pdo->prepare('SELECT * FROM users WHERE email = ?');
$stmt->execute([trim((string)($input['email'] ?? ''))]);
$user = $stmt->fetch();

if (!$user || !password_verify((string)($input['password'] ?? ''), $user['password_hash'])) {
    http_response_code(401);
    exit(json_encode(['error' => 'Wrong email or password']));
}

session_regenerate_id(true);
$_SESSION['user_id'] = $user['id'];
$_SESSION['role'] = $user['role'];
$_SESSION['csrf'] = bin2hex(random_bytes(32));
echo json_encode(['name' => $user['name'], 'role' => $user['role'], 'csrf' => $_SESSION['csrf']]);
