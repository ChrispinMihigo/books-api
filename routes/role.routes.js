const express = require("express");
const router = express.Router();
const { showUsersRoles } = require("../controllers/user.controller.js");
const { currentUser } = require("../middleware/current.user.js");

// GET users/roles - afficher les roles disponibles
router.get("/", currentUser, showUsersRoles);

module.exports = router;
