<?php
// bootstrap.php — shared setup loaded by EVERY api endpoint via require.
// It runs before any endpoint logic, so it handles the cross-cutting concerns:
//   1. Forces every response to be JSON.
//   2. Installs a global exception handler so PHP errors become a clean
//      {"error":"Server error"} 500 instead of leaking stack traces.
//   3. Configures + starts the PHP session (login state lives here).
//      httponly  = JS can't read the cookie (XSS protection)
//      samesite  = cookie not sent on cross-site requests (CSRF mitigation)
//      secure    = only sent over HTTPS (auto-enabled when deployed on HTTPS)
//   4. Opens the PDO MySQL connection. EMULATE_PREPARES=false makes real
//      prepared statements (SQL-injection protection). Change creds on deploy.
//   5. Reads the JSON request body once into $input for all endpoints.
header('Content-Type: application/json');
set_exception_handler(function ($e) {
    error_log($e->getMessage()); // real error goes to the PHP error log only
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
