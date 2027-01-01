<?php
// auth/login.php — verify email+password, rate-limited (5 fails/15min per email+IP). On success: new session id, stores user_id/role/csrf in $_SESSION.

require __DIR__ . '/../config/bootstrap.php';
if ($_SERVER['REQUEST_METHOD'] !== 'POST') { http_response_code(405); exit; }

$email = trim((string)($input['email'] ?? ''));
$ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';

$stmt = $pdo->prepare("SELECT COUNT(*) AS fails FROM login_attempts
    WHERE email = ? AND ip = ? AND success = 0 AND attempted_at > NOW() - INTERVAL 15 MINUTE");
$stmt->execute([$email, $ip]);
if ((int)$stmt->fetch()['fails'] >= 5) {
    http_response_code(429);
    exit(json_encode(['error' => 'Too many failed attempts, try again later']));
}

$stmt = $pdo->prepare('SELECT * FROM users WHERE email = ?');
$stmt->execute([$email]);
$user = $stmt->fetch();

if (!$user || !password_verify((string)($input['password'] ?? ''), $user['password_hash'])) {
    $pdo->prepare('INSERT INTO login_attempts (email, ip, success) VALUES (?, ?, 0)')->execute([$email, $ip]);
    http_response_code(401);
    exit(json_encode(['error' => 'Wrong email or password']));
}

$pdo->prepare('DELETE FROM login_attempts WHERE email = ? AND ip = ?')->execute([$email, $ip]);
session_regenerate_id(true);
$_SESSION['user_id'] = $user['id'];
$_SESSION['role'] = $user['role'];
$_SESSION['csrf'] = bin2hex(random_bytes(32));
echo json_encode(['name' => $user['name'], 'role' => $user['role'], 'csrf' => $_SESSION['csrf']]);
