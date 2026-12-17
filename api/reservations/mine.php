<?php
require __DIR__ . '/../config/bootstrap.php';
$allowed = ['student'];
require __DIR__ . '/../middleware/role.php';

$stmt = $pdo->prepare("SELECT r.id, r.status, r.created_at,
        l.id AS listing_id, l.title, l.price, l.status AS listing_status
        FROM reservations r JOIN listings l ON l.id = r.listing_id
        WHERE r.student_id = ? ORDER BY r.id DESC");
$stmt->execute([$_SESSION['user_id']]);
echo json_encode($stmt->fetchAll());
