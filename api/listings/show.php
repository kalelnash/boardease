<?php
require __DIR__ . '/../config/bootstrap.php';

$id = (int)($_GET['id'] ?? 0);
$stmt = $pdo->prepare('SELECT * FROM listings WHERE id = ?');
$stmt->execute([$id]);
$listing = $stmt->fetch();
if (!$listing) {
    http_response_code(404);
    exit(json_encode(['error' => 'Not found']));
}

$isOwner = !empty($_SESSION['user_id']) && (int)$_SESSION['user_id'] === (int)$listing['owner_id'];
$isAdmin = ($_SESSION['role'] ?? '') === 'admin';
if ($listing['status'] !== 'verified' && !$isOwner && !$isAdmin) {
    http_response_code(404);
    exit(json_encode(['error' => 'Not found']));
}

$photos = $pdo->prepare('SELECT id, path FROM photos WHERE listing_id = ?');
$photos->execute([$id]);
$listing['photos'] = $photos->fetchAll();

echo json_encode($listing);
