const express = require("express");
const router = express.Router();
const {
  showAllbooks,
  showOneBook,
  addBook,
  updateBook,
  deleteOneBook,
  showBooksByStatus,
  showBookTransactions,
  checkAvailability,
} = require("../controllers/book.controller.js");
const {
  dataValidator,
  urlParamsValidator,
  urlBookStatusValidator,
  bookDataUpdateValidator,
} = require("../validators/book.validator.js");
const { currentUser } = require("../middleware/current.user.js");

// GET /books - afficher la liste de tous les livres
router.get("/", currentUser, showAllbooks);

// GET /books/status/:status - afficher les livres en fonction de leurs status
router.get(
  "/status/:status",
  currentUser,
  urlBookStatusValidator,
  showBooksByStatus
);

// GET /books/:id - obtenir un livre
router.get("/:id", currentUser, urlParamsValidator, showOneBook);

// POST /books - ajouter un livre
router.post("/", currentUser, dataValidator, addBook);

// PUT /books/:id - modifier un livre
router.put(
  "/:id",
  currentUser,
  urlParamsValidator,
  bookDataUpdateValidator,
  updateBook
);

// DELETE /books/:id - supprimer un livre
router.delete("/:id", currentUser, urlParamsValidator, deleteOneBook);

// GET /books/:id/transactions - afficher toutes les transactions liées à un livre
router.get(
  "/:id/transactions",
  currentUser,
  urlParamsValidator,
  showBookTransactions
);

// GET /books/:id/availability - vérifier la disponibilité d'un livre
router.get(
  "/:id/availability",
  currentUser,
  urlParamsValidator,
  checkAvailability
);

module.exports = router;
