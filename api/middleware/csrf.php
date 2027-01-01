<?php
// middleware/csrf.php — "did this request really come from our own frontend?"
// The frontend stores a random token (from auth/me.php or login) and sends it
// back in the X-CSRF-Token header on every POST. We compare it against the
// token stored in the session using hash_equals (timing-attack safe).
// Without this, a malicious site could trick a logged-in user's browser into
// POSTing to our API (e.g. deleting their listings).
$sent = $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '';
if (empty($_SESSION['csrf']) || !hash_equals($_SESSION['csrf'], $sent)) {
    http_response_code(403);
    exit(json_encode(['error' => 'Invalid CSRF token']));
}
