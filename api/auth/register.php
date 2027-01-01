<?php
// register.php — create a new user account.
// Public endpoint (no login yet), so NO CSRF check — same as login.php.
// Protected by a per-IP rate limit so bots can't mass-create accounts:
// max 10 registration attempts per IP per hour, tracked in login_attempts
// using the marker email '__register__' (success=0 rows act as attempt log).
require __DIR__ . '/../config/bootstrap.php';
if ($_SERVER['REQUEST_METHOD'] !== 'POST') { http_response_code(405); exit; }

$ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';

// --- Rate limit: count this IP's register attempts in the last hour ---
$stmt = $pdo->prepare("SELECT COUNT(*) AS tries FROM login_attempts
    WHERE email = '__register__' AND ip = ? AND attempted_at > NOW() - INTERVAL 1 HOUR");
$stmt->execute([$ip]);
if ((int)$stmt->fetch()['tries'] >= 10) {
    http_response_code(429);
    exit(json_encode(['error' => 'Too many attempts, try again later']));
}

// Log this attempt (housekeeping: drop attempt rows older than a day)
$pdo->prepare("INSERT INTO login_attempts (email, ip, success) VALUES ('__register__', ?, 0)")->execute([$ip]);
$pdo->exec("DELETE FROM login_attempts WHERE attempted_at < NOW() - INTERVAL 1 DAY");

// --- Validate input ---
$name = trim((string)($input['name'] ?? ''));
$email = trim((string)($input['email'] ?? ''));
$password = (string)($input['password'] ?? '');
$role = $input['role'] ?? '';

if ($name === '' || !filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($password) < 8
    || !in_array($role, ['student', 'owner'], true)) {
    http_response_code(422);
    exit(json_encode(['error' => 'Check name, email, password (8+) and role']));
}

// Emails must be unique — this is also what makes login lookups safe.
$check = $pdo->prepare('SELECT id FROM users WHERE email = ?');
$check->execute([$email]);
if ($check->fetch()) {
    http_response_code(409);
    exit(json_encode(['error' => 'Email already registered']));
}

// password_hash() uses bcrypt — the plain password is NEVER stored.
$stmt = $pdo->prepare('INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)');
$stmt->execute([$name, $email, password_hash($password, PASSWORD_DEFAULT), $role]);
http_response_code(201);
echo json_encode(['message' => 'Registered']);
