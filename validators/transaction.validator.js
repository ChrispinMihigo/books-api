const { param, body } = require("express-validator");

const dataTransactionValidator = [
  body("bookedDate")
    .exists({ checkFalsy: true })
    .withMessage("Date d'emprunt requis")
    .isDate()
    .withMessage("Date d'emprunt invalide"),
  body("returnedDate")
    .exists({ checkFalsy: true })
    .withMessage("Date de retour requis")
    .isDate()
    .withMessage("Date de retour invalide"),
  body("comment")
    .optional()
    .isString()
    .withMessage("Le nom de l'auther doit être un chaîne de caractère"),
  body("booked_to_id")
    .exists()
    .withMessage("Id de l'emprunteur requis")
    .isInt()
    .withMessage("l'id de l'emprunteur doit être un nombre entier"),
  body("book_id")
    .exists()
    .withMessage("Id du livre requis")
    .isInt()
    .withMessage("L'id du livre doit être un nombre entier"),
];

const updateTansactionValidator = [
  body("returnedDate")
    .optional()
    .isDate()
    .withMessage("Date de retour invalide"),
  body("status")
    .optional()
    .isString()
    .withMessage(
      "Le statut de la transaction doit être une chaine de carectère"
    )
    .isIn(["ongoing", "returned", "lost"])
    .withMessage("Statut invalid"),
  body("comment")
    .optional()
    .isString()
    .withMessage("Le nom de l'auther doit être un chaîne de caractère"),
];

const urlParamsValidator = [
  param("id").isInt().withMessage("L'id doit être un nombre entier"),
];

const urlTransactionStatusValidator = [
  param("status")
    .isString()
    .withMessage(
      "Le statut de la transaction doit être une chaine de carectère"
    )
    .isIn(["ongoing", "returned", "lost"])
    .withMessage("Statut invalid"),
];

const markReturnedTransactionValidator = [
  body("transaction_id")
    .exists()
    .withMessage("Id de la transaction requis")
    .isInt()
    .withMessage("l'id de la transaction doit être un nombre entier"),
  body("returnedDate")
    .exists({ checkFalsy: true })
    .withMessage("Date de retour requis")
    .isDate()
    .withMessage("Date de retour invalide"),
];

module.exports = {
  dataTransactionValidator,
  urlParamsValidator,
  updateTansactionValidator,
  urlTransactionStatusValidator,
  markReturnedTransactionValidator,
};
