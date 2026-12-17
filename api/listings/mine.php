<?php
require __DIR__ . '/../config/bootstrap.php';
$allowed = ['owner'];
require __DIR__ . '/../middleware/role.php';

$stmt = $pdo->prepare('SELECT * FROM listings WHERE owner_id = ? ORDER BY id DESC');
$stmt->execute([$_SESSION['user_id']]);
$listings = $stmt->fetchAll();

$photos = $pdo->prepare('SELECT id, listing_id, path FROM photos WHERE listing_id = ?');
foreach ($listings as &$listing) {
    $photos->execute([$listing['id']]);
    $listing['photos'] = $photos->fetchAll();
}
unset($listing);

echo json_encode($listings);
