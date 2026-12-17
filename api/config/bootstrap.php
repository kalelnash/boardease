<?php
header('Content-Type: application/json');
set_exception_handler(function ($e) {
    error_log($e->getMessage());
    http_response_code(500);
    echo json_encode(['error' => 'Server error']);
});
session_set_cookie_params(['httponly' => true, 'samesite' => 'Lax', 'secure' => !empty($_SERVER['HTTPS'])]);
session_start();
// WAMP defaults. Change these when you deploy.
$pdo = new PDO('mysql:host=localhost;dbname=boardease;charset=utf8mb4', 'root', '', [
    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    PDO::ATTR_EMULATE_PREPARES => false,
]);
$input = json_decode(file_get_contents('php://input'), true) ?: [];
