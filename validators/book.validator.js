const { param, body } = require("express-validator");

const dataValidator = [
  body("title")
    .exists({ checkFalsy: true })
    .withMessage("Titre requis")
    .isString()
    .withMessage("Le titre n'est pas une chaîne de caractère"),
  body("author")
    .exists({ checkFalsy: true })
    .withMessage("Auther requis")
    .isString()
    .withMessage("Le nom de l'auther doit être un chaîne de caractère"),
  body("publishedDate")
    .exists({ checkFalsy: true })
    .withMessage("Date de publication requis")
    .isString()
    .withMessage("L'année de publication doit être un chaîne de caractère"),
  body("pages")
    .exists({ checkFalsy: true })
    .withMessage("Nombre des pages requis")
    .isInt({ gt: 10 })
    .withMessage(
      "Le nombre des pages doit être un nombre entier et supérieur à 10"
    ),
  body("genre")
    .exists({ checkFalsy: true })
    .withMessage("Genre du livre requis")
    .isString()
    .withMessage("Le genre du livre doit être un chaîne de caractère"),
  body("numberOfCopies")
    .optional()
    .isInt()
    .withMessage("Le nombre des copies doit être un nombre entier"),
];

const bookDataUpdateValidator = [
  body("title")
    .optional()
    .isString()
    .withMessage("Le titre n'est pas une chaîne de caractère"),
  body("author")
    .optional()
    .isString()
    .withMessage("Le nom de l'auther doit être un chaîne de caractère"),
  body("publishedDate")
    .optional()
    .isString()
    .withMessage("L'année de publication doit être un chaîne de caractère"),
  body("pages")
    .optional()
    .isInt({ gt: 10 })
    .withMessage(
      "Le nombre des pages doit être un nombre entier et supérieur à 10"
    ),
  body("genre")
    .optional()
    .isString()
    .withMessage("Le genre du livre doit être un chaîne de caractère"),
  body("numberOfCopies")
    .optional()
    .isInt()
    .withMessage("Le nombre des copies doit être un nombre entier"),
];

const urlParamsValidator = [
  param("id").isInt().withMessage("L'id doit être un nombre entier"),
];

const urlBookStatusValidator = [
  param("status")
    .isString()
    .withMessage("Le statut du livre doit être une chaine de carectère")
    .isIn(["available", "borrowed", "unavailable"])
    .withMessage("Statut invalid"),
];

module.exports = {
  dataValidator,
  bookDataUpdateValidator,
  urlParamsValidator,
  urlBookStatusValidator,
};
