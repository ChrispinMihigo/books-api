const { messages, status, statusCode } = require("../help/help");
const { body } = require("express-validator");

const err = {
  admin: {
    message: "Seuls les admins sont autorisés à effectuer cette tâche",
    status: status.ERROR,
    statusCode: statusCode.UNAUTHORIZED,
  },
  premium: {
    message:
      "Seuls les admins et les premium sont autorisés à effectuer cette tâche",
    status: status.ERROR,
    statusCode: statusCode.UNAUTHORIZED,
  },
  lite: {
    message: "Une connexion est requise pour effectuer cette tâche",
    status: status.ERROR,
    statusCode: statusCode.UNAUTHORIZED,
  },
};

const isAdmin = (paylod) => {
  if (!paylod) return err.lite;
  if (paylod.role !== "admin") return err.admin;
};

const isPremium = (paylod) => {
  if (!paylod) return err.lite;
  if (paylod.role !== "premium" && paylod.role !== "admin") return err.premium;
};

const isLite = (paylod) => {
  if (!paylod) return err.lite;
};

const loginValidator = [
  body("email")
    .exists({ checkFalsy: true })
    .withMessage("Email requis")
    .isEmail()
    .withMessage("Email invalid"),
  body("password")
    .exists()
    .withMessage("Mot de passe requis")
    .isLength({ min: 8 })
    .withMessage("Le mot de passe doit avoir au moins 8 caractères"),
];

const dataValidator = [
  body("name")
    .exists({ checkFalsy: true })
    .withMessage("Nom requis")
    .isString()
    .withMessage("Le nom doit être une chaîne de caractère"),
  body("email")
    .exists({ checkFalsy: true })
    .withMessage("Email requis")
    .isEmail()
    .withMessage("Email invalid"),
  body("password")
    .exists()
    .withMessage("Mot de passe requis")
    .isLength({ min: 8 })
    .withMessage("Le mot de passe doit avoir au moins 8 caractères"),
  body("role")
    .exists({ checkFalsy: true })
    .withMessage("Role requis")
    .isString()
    .withMessage("Le role soit être une chaîne de caractère!")
    .isIn(["admin", "premium", "lite"])
    .withMessage("Role invalid"),
];

module.exports = { isAdmin, isPremium, isLite, loginValidator, dataValidator };
