-- Optional public contact channels shown as icons on listing cards
ALTER TABLE listings ADD COLUMN facebook_url VARCHAR(255) NULL AFTER contact_consent;
ALTER TABLE listings ADD COLUMN contact_email VARCHAR(150) NULL AFTER facebook_url;
