<?php
// admin/users.php — admin-only: list all user accounts (no password hashes).

require __DIR__ . '/../config/bootstrap.php';
$allowed = ['admin'];
require __DIR__ . '/../middleware/role.php';

$stmt = $pdo->query('SELECT id, name, email, role, created_at FROM users ORDER BY id');
echo json_encode($stmt->fetchAll());
