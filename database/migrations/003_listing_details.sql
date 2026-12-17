ALTER TABLE listings
  ADD COLUMN room_type ENUM('solo','shared') NULL AFTER gender_policy,
  ADD COLUMN deposit DECIMAL(10,2) NULL AFTER price,
  ADD COLUMN water_included TINYINT(1) NULL,
  ADD COLUMN electricity_included TINYINT(1) NULL,
  ADD COLUMN wifi TINYINT(1) NULL,
  ADD COLUMN private_cr TINYINT(1) NULL,
  ADD COLUMN cooking_allowed TINYINT(1) NULL,
  ADD COLUMN curfew_time TIME NULL,
  ADD COLUMN visitor_policy VARCHAR(255) NULL,
  ADD COLUMN contact_number VARCHAR(20) NULL,
  ADD COLUMN contact_consent TINYINT(1) NOT NULL DEFAULT 0;
