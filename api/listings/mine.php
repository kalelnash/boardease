<?php
// listings/mine.php — owner-only: all of MY listings (any status) with their photos.

require __DIR__ . '/../config/bootstrap.php';
$allowed = ['owner'];
require __DIR__ . '/../middleware/role.php';

$stmt = $pdo->prepare('SELECT * FROM listings WHERE owner_id = ? ORDER BY id DESC');
$stmt->execute([$_SESSION['user_id']]);
$listings = $stmt->fetchAll();

$photos = [];
if ($listings) {
    $ids = array_column($listings, 'id');
    $placeholders = implode(',', array_fill(0, count($ids), '?'));
    $stmt = $pdo->prepare("SELECT id, listing_id, path FROM photos WHERE listing_id IN ($placeholders)");
    $stmt->execute($ids);
    foreach ($stmt->fetchAll() as $photo) {
        $photos[$photo['listing_id']][] = $photo;
    }
}
foreach ($listings as &$listing) {
    $listing['photos'] = $photos[$listing['id']] ?? [];
}
unset($listing);

echo json_encode($listings);
