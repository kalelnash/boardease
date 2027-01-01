<?php
// middleware/auth.php — "are you logged in?"
// Checks that the session has a user_id (set by login.php).
// Endpoints require this BEFORE role.php, so anonymous requests get 401.
if (empty($_SESSION['user_id'])) {
    http_response_code(401);
    exit(json_encode(['error' => 'Please log in']));
}
