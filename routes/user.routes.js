const express = require("express");
const router = express.Router();
const {
  showAllUser,
  showOneUser,
  updateUser,
  deleteOneUser,
  showUserTransactions,
  showUsersRoles,
  showUserBorrowedBooks,
  changeUserPassword,
} = require("../controllers/user.controller.js");
const {
  dataValidator,
  urlParamsValidator,
  userUpdateValidator,
  userChangePasswordValidator,
} = require("../validators/user.validator.js");
const { currentUser } = require("../middleware/current.user.js");
const {
  showAllTransactions,
} = require("../controllers/transaction.controller.js");

// GET /users - afficher tous les utilisateurs
router.get("/", currentUser, showAllUser);

// GET /users/:id - obtenir un utilisateur
router.get("/:id", currentUser, urlParamsValidator, showOneUser);

// PUT /users/:id - modifier les information d'un utilisateur
router.put(
  "/:id",
  currentUser,
  urlParamsValidator,
  userUpdateValidator,
  updateUser
);

// DELETE /users/:id - supprimer un utilisateur
router.delete("/:id", currentUser, urlParamsValidator, deleteOneUser);

// GET /users/:id/books - afficher tous les livres empruntés par un utilisateur
router.get(
  "/:id/books",
  currentUser,
  urlParamsValidator,
  showUserBorrowedBooks
);

// GET /users/:id/transactions - afficher toutes les transactions d'un utilisateur
router.get(
  "/:id/transactions",
  currentUser,
  urlParamsValidator,
  showUserTransactions
);

// GET users/roles - afficher les roles disponibles
router.get("/roles", currentUser, showUsersRoles);

// PUT /users/:id/password - modifier le mot de passe d'un utilisateur
router.put(
  "/:id/password",
  currentUser,
  urlParamsValidator,
  userChangePasswordValidator,
  changeUserPassword
);

module.exports = router;
