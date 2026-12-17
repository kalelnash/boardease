<?php
// set $allowed = ['owner']; before requiring this file
require __DIR__ . '/auth.php';
if (!in_array($_SESSION['role'], $allowed, true)) {
    http_response_code(403);
    exit(json_encode(['error' => 'Not allowed']));
}
