const mysql = require("mysql");
const dotenv = require("dotenv");
dotenv.config();

const dbConfig = {
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
};

const connection = mysql.createConnection(dbConfig);

const booksQueries = {
  selectAllQuery: "SELECT * FROM livres",
  selectByStatusQuery: "SELECT id, title, status FROM livres WHERE status = ?",
  selectOneByIdQuery: "SELECT * FROM livres WHERE id = ?",
  selectOneByTitleQuery: "SELECT * FROM livres WHERE title = ?",
  selectOneByUserIdQuery: "SELECT user_id FROM livres WHERE id = ?",
  insertQuery: "INSERT INTO livres SET ?",
  updateOneByIdQuery: "UPDATE livres SET ? WHERE id = ?",
  deleteAllQuery: "DELETE FROM livres",
  deleteOneByIdQuery: "DELETE FROM livres WHERE id = ?",
};

const usersQueries = {
  selectAllQuery: "SELECT * FROM utilisateurs",
  selectOneByIdQuery: "SELECT * FROM utilisateurs WHERE id = ?",
  selectOneByEmailQuery: "SELECT * FROM utilisateurs WHERE email = ?",
  insertQuery: "INSERT INTO utilisateurs SET ?",
  updateOneByIdQuery: "UPDATE utilisateurs SET ? WHERE id = ?",
  deleteAllQuery: "DELETE FROM utilisateurs",
  deleteOneByIdQuery: "DELETE FROM utilisateurs WHERE id = ?",
};

const transactionQueries = {
  selectAllQuery: "SELECT * FROM transactions",
  selectAllDetailledQuery: `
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
  `,
  selectAllDetailledPremiumQuery: `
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
    WHERE t.user_id = ? OR t.booked_to_id = ?
  `,
  selectAllDetailledLiteQuery: `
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
    WHERE t.booked_to_id = ?
  `,
  selectOneByIdQuery: "SELECT * FROM transactions WHERE id = ?",
  selectAllByUserQuery:
    "SELECT id, book_id, status FROM transactions WHERE user_id = ? OR booked_to_id = ?",
  selectAllByBookQuery:
    "SELECT id, user_id, bookedDate FROM transactions WHERE book_id = ?",
  selectAllByStatusQuery:
    "SELECT id, book_id, status FROM transactions WHERE status = ?",
  selectAllDetailledByStatusQuery: `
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
    WHERE t.status = ?  
  `,
  selectAllOngoigByUserQuery:
    "SELECT book_id, status, id FROM transactions WHERE booked_to_id = ? AND status = 'ongoing'",
  selectAllOngoigByUserQuery2:
    "SELECT t.book_id, l.title, l.author, t.status, t.booked_to_id, t.id FROM livres l JOIN transactions t ON t.book_id = l.id WHERE t.booked_to_id = ? AND t.status = 'ongoing'",
  insertQuery: "INSERT INTO transactions SET ?",
  updateOneByIdQuery: "UPDATE transactions SET ? WHERE id = ?",
  deleteAllQuery: "DELETE FROM transactions",
  deleteOneByIdQuery: "DELETE FROM transactions WHERE id = ?",
};

module.exports = {
  connection,
  booksQueries,
  usersQueries,
  transactionQueries,
};
