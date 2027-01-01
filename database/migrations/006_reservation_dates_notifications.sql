-- Reservation move-in dates + in-app notifications
ALTER TABLE reservations
  ADD COLUMN move_in_date DATE NULL AFTER status,
  ADD COLUMN duration_months TINYINT UNSIGNED NULL AFTER move_in_date;

CREATE TABLE notifications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  reservation_id INT NULL,
  type VARCHAR(30) NOT NULL,
  message VARCHAR(255) NOT NULL,
  is_read TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (reservation_id) REFERENCES reservations(id) ON DELETE SET NULL,
  INDEX idx_user_unread (user_id, is_read)
) ENGINE=InnoDB;
