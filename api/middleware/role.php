<?php
// middleware/role.php — "do you have the right role for this endpoint?"
// Endpoints set $allowed BEFORE requiring this file, e.g.:
//     $allowed = ['owner'];
//     require __DIR__ . '/../middleware/role.php';
// It first requires auth.php (must be logged in), then checks the session
// role is one of the allowed values. Wrong role → 403.
// Roles in the DB: 'student', 'owner', 'admin'.
require __DIR__ . '/auth.php';
if (!in_array($_SESSION['role'], $allowed, true)) {
    http_response_code(403);
    exit(json_encode(['error' => 'Not allowed']));
}
