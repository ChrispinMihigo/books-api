CREATE DATABASE IF NOT EXISTS bibliotheque;

USE bibliotheque;

DROP TABLE IF EXISTS transactions;
DROP TABLE IF EXISTS livres;
DROP TABLE IF EXISTS utilisateurs;

CREATE TABLE IF NOT EXISTS utilisateurs (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('admin', 'premium', 'lite') NOT NULL DEFAULT 'lite'
);

CREATE TABLE IF NOT EXISTS livres (
    id INT PRIMARY KEY AUTO_INCREMENT,
    title VARCHAR(255) NOT NULL,
    author VARCHAR(255) NOT NULL,
    publishedDate VARCHAR(255),
    pages INT UNSIGNED,
    genre VARCHAR(255),
    numberOfCopies INT UNSIGNED DEFAULT 1,
    status ENUM('available', 'borrowed', 'unavailable') DEFAULT 'available',
    user_id INT,
    FOREIGN KEY (user_id) REFERENCES utilisateurs(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS transactions (
    id INT PRIMARY KEY AUTO_INCREMENT,
    bookedDate TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    returnedDate TIMESTAMP NULL,
    numberOfCopies INT UNSIGNED DEFAULT 1,
    comment TEXT,
    status ENUM('ongoing', 'returned', 'lost') DEFAULT 'ongoing',
    user_id INT,
    booked_to_id INT,
    book_id INT,
    FOREIGN KEY (user_id) REFERENCES utilisateurs(id) ON DELETE SET NULL,
    FOREIGN KEY (booked_to_id) REFERENCES utilisateurs(id) ON DELETE SET NULL,
    FOREIGN KEY (book_id) REFERENCES livres(id) ON DELETE CASCADE
);

SELECT 
    t.id,
    l.title as book,
    u.name as user,
    u2.name as booked_to ,
    t.bookedDate,
    t.returnedDate,
    t.status
FROM transactions t
JOIN livres l
ON t.book_id = l.id
JOIN utilisateurs u
ON t.user_id = u.id
JOIN utilisateurs u2
ON t.booked_to_id = u2.id


SELECT 
    t.id,
    l.title as book,
    u.name as user,
    u2.name as booked_to ,
    t.bookedDate,
    t.returnedDate,
    t.status
FROM transactions t
JOIN livres l
ON t.book_id = l.id
JOIN utilisateurs u
ON t.user_id = u.id
JOIN utilisateurs u2
ON t.booked_to_id = u2.id
WHERE t.status = 'ongoing'

SELECT 
      t.id,
      l.title as book,
      u.name as user,
      u2.name as booked_to ,
      t.bookedDate,
      t.returnedDate,
      t.status
    FROM transactions t
    JOIN livres l
    ON t.book_id = l.id
    JOIN utilisateurs u
    ON t.user_id = u.id
    JOIN utilisateurs u2
    ON t.booked_to_id = u2.id
    WHERE t.user_id = 8 OR t.booked_to_id = 8


SELECT 
      t.id,
      l.title as book,
      u.name as user,
      u2.name as booked_to ,
      t.bookedDate,
      t.returnedDate,
      t.status
    FROM transactions t
    JOIN livres l
    ON t.book_id = l.id
    JOIN utilisateurs u
    ON t.user_id = u.id
    JOIN utilisateurs u2
    ON t.booked_to_id = u2.id
    WHERE t.booked_to_id = 19

SELECT 
    t.id,
    l.title as book,
    u.name as user,
    u2.name as booked_to ,
    t.bookedDate,
    t.returnedDate,
    t.status
FROM transactions t
JOIN livres l ON t.book_id = l.id
JOIN utilisateurs u ON t.user_id = u.id
JOIN utilisateurs u2 ON t.booked_to_id = u2.id

