<?php
// admin/user_update.php — admin-only: change a user's role and/or reset their password.
// POST {user_id, role?} or {user_id, password?}. Admins cannot change their OWN role
// (prevents locking themselves out) and roles are whitelisted — 'admin' stays assignable
// by admins only through this endpoint.

require __DIR__ . '/../config/bootstrap.php';
if ($_SERVER['REQUEST_METHOD'] !== 'POST') { http_response_code(405); exit; }
require __DIR__ . '/../middleware/csrf.php';
$allowed = ['admin'];
require __DIR__ . '/../middleware/role.php';

$user_id = (int)($input['user_id'] ?? 0);
$stmt = $pdo->prepare('SELECT id, role FROM users WHERE id = ?');
$stmt->execute([$user_id]);
$user = $stmt->fetch();
if (!$user) { http_response_code(404); exit(json_encode(['error' => 'Not found'])); }

$changed = [];

if (array_key_exists('role', $input)) {
    $role = $input['role'];
    if (!in_array($role, ['student', 'owner', 'admin'], true)) {
        http_response_code(422); exit(json_encode(['error' => 'Check role']));
    }
    if ($user_id === (int)$_SESSION['user_id']) {
        http_response_code(422); exit(json_encode(['error' => 'You cannot change your own role']));
    }
    $stmt = $pdo->prepare('UPDATE users SET role = ? WHERE id = ?');
    $stmt->execute([$role, $user_id]);
    $changed[] = 'role';
}

if (array_key_exists('password', $input)) {
    $password = (string)$input['password'];
    if (strlen($password) < 8) {
        http_response_code(422); exit(json_encode(['error' => 'Password must be at least 8 characters']));
    }
    $stmt = $pdo->prepare('UPDATE users SET password_hash = ? WHERE id = ?');
    $stmt->execute([password_hash($password, PASSWORD_DEFAULT), $user_id]);
    $changed[] = 'password';
}

if (!$changed) { http_response_code(422); exit(json_encode(['error' => 'Nothing to update'])); }
echo json_encode(['ok' => true, 'changed' => $changed]);
