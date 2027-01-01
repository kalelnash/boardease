<?php
// listings/show.php — PUBLIC single listing detail. Non-verified listings are visible only to their owner or an admin. contact_number is stripped unless consent (or owner/admin viewer).

require __DIR__ . '/../config/bootstrap.php';

$id = (int)($_GET['id'] ?? 0);
$stmt = $pdo->prepare('SELECT l.*, u.name AS owner_name FROM listings l JOIN users u ON u.id = l.owner_id WHERE l.id = ?');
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

// Contact number is public only with the owner's consent.
if (!$isOwner && !$isAdmin && empty($listing['contact_consent'])) {
    unset($listing['contact_number']);
}

$photos = $pdo->prepare('SELECT id, path FROM photos WHERE listing_id = ?');
$photos->execute([$id]);
$listing['photos'] = $photos->fetchAll();

echo json_encode($listing);
