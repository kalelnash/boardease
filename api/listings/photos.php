<?php
// listings/photos.php — owner-only: upload a photo (multipart). Validates real MIME type via finfo (JPG/PNG only, so no PHP upload), 5MB max, random filename.

require __DIR__ . '/../config/bootstrap.php';
if ($_SERVER['REQUEST_METHOD'] !== 'POST') { http_response_code(405); exit; }
require __DIR__ . '/../middleware/csrf.php';
$allowed = ['owner'];
require __DIR__ . '/../middleware/role.php';

$id = (int)($_POST['listing_id'] ?? 0);
$stmt = $pdo->prepare('SELECT id FROM listings WHERE id = ? AND owner_id = ?');
$stmt->execute([$id, $_SESSION['user_id']]);
if (!$stmt->fetch()) {
    http_response_code(404);
    exit(json_encode(['error' => 'Not found']));
}

$ctype = $_SERVER['CONTENT_TYPE'] ?? '';
if (stripos($ctype, 'multipart/form-data') !== 0) {
    http_response_code(422);
    exit(json_encode(['error' => 'Expected multipart upload']));
}

$file = $_FILES['photo'] ?? null;
if (!$file || $file['error'] !== UPLOAD_ERR_OK || $file['size'] > 5 * 1024 * 1024) {
    http_response_code(422);
    exit(json_encode(['error' => 'Upload a photo under 5MB']));
}

$mime = (new finfo(FILEINFO_MIME_TYPE))->file($file['tmp_name']);
$ext = ['image/jpeg' => 'jpg', 'image/png' => 'png'][$mime] ?? null;
if (!$ext) {
    http_response_code(422);
    exit(json_encode(['error' => 'Only JPG or PNG photos allowed']));
}

$filename = bin2hex(random_bytes(16)) . '.' . $ext;
$dir = __DIR__ . '/../uploads';
if (!move_uploaded_file($file['tmp_name'], "$dir/$filename")) {
    http_response_code(500);
    exit(json_encode(['error' => 'Could not save photo']));
}

$path = 'uploads/' . $filename;
$stmt = $pdo->prepare('INSERT INTO photos (listing_id, path) VALUES (?, ?)');
$stmt->execute([$id, $path]);

http_response_code(201);
echo json_encode(['id' => (int)$pdo->lastInsertId(), 'path' => $path]);
