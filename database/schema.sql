CREATE DATABASE IF NOT EXISTS boardease CHARACTER SET utf8mb4;
USE boardease;

CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('student','owner','admin') NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE listings (
  id INT AUTO_INCREMENT PRIMARY KEY,
  owner_id INT NOT NULL,
  title VARCHAR(150) NOT NULL,
  description TEXT NOT NULL,
  price DECIMAL(8,2) NOT NULL,
  gender_policy ENUM('male','female','mixed') NOT NULL,
  lat DECIMAL(10,7) NOT NULL,
  lng DECIMAL(10,7) NOT NULL,
  total_slots INT UNSIGNED NOT NULL,
  occupied INT UNSIGNED NOT NULL DEFAULT 0,
  status ENUM('pending','verified','rejected') NOT NULL DEFAULT 'pending',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CHECK (occupied <= total_slots),
  FOREIGN KEY (owner_id) REFERENCES users(id)
) ENGINE=InnoDB;

CREATE TABLE photos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  listing_id INT NOT NULL,
  path VARCHAR(255) NOT NULL,
  FOREIGN KEY (listing_id) REFERENCES listings(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE reservations (
  id INT AUTO_INCREMENT PRIMARY KEY,
  listing_id INT NOT NULL,
  student_id INT NOT NULL,
  status ENUM('pending','approved','declined','cancelled') NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (listing_id) REFERENCES listings(id),
  FOREIGN KEY (student_id) REFERENCES users(id)
) ENGINE=InnoDB;

-- sample data only; this owner cannot log in
INSERT INTO users (id,name,email,password_hash,role) VALUES (1,'Sample Owner','owner@sample.test','!','owner');
INSERT INTO listings (owner_id,title,description,price,gender_policy,lat,lng,total_slots,occupied,status) VALUES
(1,'Sample House A','Quiet room with wifi, good for studying',1200,'female',6.3330,124.9500,8,5,'verified'),
(1,'Sample House B','Shared kitchen, you can cook your meals',1000,'mixed',6.3345,124.9520,6,6,'verified');
