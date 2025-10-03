const express = require("express");
const router = express.Router();
const { login, register } = require("../controllers/auth.controller.js");
const {
  loginValidator,
  dataValidator,
} = require("../validators/auth.validator.js");
const { currentUser } = require("../middleware/current.user.js");

// POST /auth/login - se connecter
router.post("/login", loginValidator, login);

// POST /auth/register - ahouter un nouvel utilisateur
router.post("/register", currentUser, dataValidator, register);

module.exports = router;
