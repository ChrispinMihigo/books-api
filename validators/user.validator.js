const { param, body } = require("express-validator");

const dataValidator = [
  body("name")
    .exists({ checkFalsy: true })
    .withMessage("Nom requis")
    .isString()
    .withMessage("Le titre doit être une chaîne de caractère"),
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

const userUpdateValidator = [
  body("name")
    .optional()
    .isString()
    .withMessage("Le titre doit être une chaîne de caractère"),
  body("email").optional().isEmail().withMessage("Email invalid"),
  body("password")
    .optional()
    .isLength({ min: 8 })
    .withMessage("Le mot de passe doit avoir au moins 8 caractères"),
  body("role")
    .optional()
    .isString()
    .withMessage("Le role soit être une chaîne de caractère!")
    .isIn(["admin", "premium", "lite"])
    .withMessage("Role invalid"),
];

const urlParamsValidator = [
  param("id").isInt().withMessage("L'id doit être un nombre entier"),
];

const userChangePasswordValidator = [
  body("userId")
    .exists({ checkFalsy: true })
    .withMessage("Id de l'utilisateur requis")
    .isInt()
    .withMessage("l'id de l'utilisateur doit être un nombre entier"),
  body("currentPassword")
    .exists({ checkFalsy: true })
    .withMessage("Ancien mot de passe requis")
    .isLength({ min: 8 })
    .withMessage("Le mot de passe doit avoir au moins 8 caractères"),
  body("newPassword")
    .exists({ checkFalsy: true })
    .withMessage("Nouveau mot de passe requis")
    .isLength({ min: 8 })
    .withMessage("Le mot de passe doit avoir au moins 8 caractères"),
];

module.exports = {
  dataValidator,
  urlParamsValidator,
  userUpdateValidator,
  userChangePasswordValidator,
};
