const express = require("express");
const router = express.Router();
const { currentUser } = require("../middleware/current.user.js");
const {
  addTransaction,
  showAllTransactions,
  showOneTransaction,
  updateTansaction,
  deleteOneTransaction,
  showTransactionsByStatus,
  markReturnedTransaction,
} = require("../controllers/transaction.controller.js");
const {
  dataTransactionValidator,
  urlParamsValidator,
  updateTansactionValidator,
  urlTransactionStatusValidator,
  markReturnedTransactionValidator,
} = require("../validators/transaction.validator.js");

// POST /transactions/ - ajouter une nouvelle transaction
router.post("/", currentUser, dataTransactionValidator, addTransaction);

// GET /transactions/ - afficher toutes les transactions
router.get("/", currentUser, showAllTransactions);

// GET /transactions/:id - obtenir une transaction
router.get("/:id", currentUser, urlParamsValidator, showOneTransaction);

// PUT /transactions/:id - modifier les informations d'une transaction
router.put(
  "/:id",
  currentUser,
  updateTansactionValidator,
  urlParamsValidator,
  updateTansaction
);

// DELETE /transactions/:id - supprimer une transaction
router.delete("/:id", currentUser, urlParamsValidator, deleteOneTransaction);

// GET /transactions/status/:status - afficher les transaction par statut
router.get(
  "/status/:status",
  currentUser,
  urlTransactionStatusValidator,
  showTransactionsByStatus
);

// POST /transactions/return - marquer une transaction comme rétournée
router.post(
  "/return",
  currentUser,
  markReturnedTransactionValidator,
  markReturnedTransaction
);

module.exports = router;
