<?php
// lib/notify.php — insert an in-app notification for a user.
// message is truncated to the column width; reservation_id powers deep links.
function notify_user(PDO $pdo, int $user_id, string $type, string $message, ?int $reservation_id = null): void {
    $stmt = $pdo->prepare('INSERT INTO notifications (user_id, reservation_id, type, message) VALUES (?, ?, ?, ?)');
    $stmt->execute([$user_id, $reservation_id, $type, mb_substr($message, 0, 255)]);
}
