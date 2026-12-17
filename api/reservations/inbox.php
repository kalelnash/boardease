<?php
require __DIR__ . '/../config/bootstrap.php';
$allowed = ['owner'];
require __DIR__ . '/../middleware/role.php';

$sql = "SELECT r.id, r.status, r.created_at,
        l.id AS listing_id, l.title AS listing_title,
        u.name AS student_name, u.email AS student_email
        FROM reservations r
        JOIN listings l ON l.id = r.listing_id
        JOIN users u ON u.id = r.student_id
        WHERE l.owner_id = ?";
$params = [$_SESSION['user_id']];

$status = $_GET['status'] ?? '';
if (in_array($status, ['pending', 'approved', 'declined', 'cancelled'], true)) {
    $sql .= ' AND r.status = ?';
    $params[] = $status;
}

$stmt = $pdo->prepare($sql . ' ORDER BY r.id DESC');
$stmt->execute($params);
echo json_encode($stmt->fetchAll());
