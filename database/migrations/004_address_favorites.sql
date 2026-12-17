-- Listing street address/barangay text (in addition to lat/lng pin)
ALTER TABLE listings ADD COLUMN address VARCHAR(255) NULL AFTER directions;

-- Per-user favorite listings (requires login)
CREATE TABLE IF NOT EXISTS favorites (
    user_id INT NOT NULL,
    listing_id INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (user_id, listing_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (listing_id) REFERENCES listings(id) ON DELETE CASCADE
);
