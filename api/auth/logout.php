<?php
// auth/logout.php — destroy the session. Requires CSRF (it is a POST that changes state).
require __DIR__ . '/../config/bootstrap.php';
if ($_SERVER['REQUEST_METHOD'] !== 'POST') { http_response_code(405); exit; }
require __DIR__ . '/../middleware/csrf.php';
$_SESSION = [];
session_destroy();
echo json_encode(['message' => 'Logged out']);
