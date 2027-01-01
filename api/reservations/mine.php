<?php
// reservations/mine.php — student-only: MY reservations with listing info, newest first.
// Owner contact fields are exposed only once the reservation is approved.

require __DIR__ . '/../config/bootstrap.php';
$allowed = ['student'];
require __DIR__ . '/../middleware/role.php';

$stmt = $pdo->prepare("SELECT r.id, r.status, r.created_at, r.move_in_date, r.duration_months,
        l.id AS listing_id, l.title, l.price, l.status AS listing_status, l.address,
        owner.name AS owner_name,
        IF(r.status = 'approved', l.contact_number, NULL) AS contact_number,
        IF(r.status = 'approved', l.contact_email, NULL) AS contact_email,
        IF(r.status = 'approved', l.facebook_url, NULL) AS facebook_url
        FROM reservations r
        JOIN listings l ON l.id = r.listing_id
        JOIN users owner ON owner.id = l.owner_id
        WHERE r.student_id = ? ORDER BY r.id DESC");
$stmt->execute([$_SESSION['user_id']]);
echo json_encode($stmt->fetchAll());
