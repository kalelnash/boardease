<?php
$sent = $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '';
if (empty($_SESSION['csrf']) || !hash_equals($_SESSION['csrf'], $sent)) {
    http_response_code(403);
    exit(json_encode(['error' => 'Invalid CSRF token']));
}
