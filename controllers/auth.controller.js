const { validationResult } = require("express-validator");
const { connection, usersQueries } = require("../data/db.js");
const { status, statusCode, messages } = require("../help/help.js");
const jwt = require("jsonwebtoken");
const { isAdmin } = require("../validators/auth.validator.js");

// contrôleur pour la connexion
const login = (req, res) => {
  // Verification des valeurs dans le body ou l'URL de la requête
  const error = validationResult(req);
  if (!error.isEmpty()) {
    return res.status(statusCode.BAD_REQUEST).json({
      message: "Erreur dans la requête!",
      status: status.ERROR,
      statusCode: statusCode.BAD_REQUEST,
      error: error.array(),
    });
  }
  // récupération des valeurs se trouvant dans le body de la requête
  const { email, password } = req.body;

  // requête pour récuperer les données sur l'utilisateut s'il existe
  connection.query(
    usersQueries.selectOneByEmailQuery,
    email,
    (err, userResult) => {
      // capture d'une erreur pouvant survenir lors de la requête
      if (err) {
        return res.status(statusCode.INTERNAL_SERVER_ERROR).json({
          message: "Erreur lors de la récupération de l'utilisateur!",
          status: status.ERROR,
          statusCode: statusCode.INTERNAL_SERVER_ERROR,
        });
      }
      // retour d'un message appropriet si l'utilisateur n'existe pas
      if (!userResult || userResult.length === 0) {
        return res.status(statusCode.NOT_FOUND).json({
          message: "Utilisateur non trouvé!",
          status: status.ERROR,
          statusCode: statusCode.NOT_FOUND,
        });
      }
      const user = userResult[0];
      // verification du mot de passe
      if (user.password !== password) {
        return res.status(statusCode.UNAUTHORIZED).json({
          message: "Mot de passe incorrect!",
          status: status.ERROR,
          statusCode: statusCode.UNAUTHORIZED,
        });
      }
      // création d'un token avec l'id, l'email et le role de l'utilisateur
      const dataInToken = {
        id: user.id,
        email: user.email,
        role: user.role,
      };
      // preparation des données à afficher lors de la confirmation de la connexion
      const dataShow = {
        id: user.id,
        name: user.name,
        role: user.role,
      };
      const userJwt = jwt.sign(dataInToken, process.env.JWT_KEY);
      return res.status(statusCode.OK).json({
        message: "Utilisateur connecté",
        status: status.SUCCESS,
        statusCode: statusCode.OK,
        token: userJwt,
        user: dataShow,
      });
    }
  );
};

// contrôlleur de l'enregistrement de l'utilisateur
const register = (req, res) => {
  // verification des privilèges de l'utilisateur connecté
  const userData = req.currentUser;
  const err = isAdmin(userData);
  if (err) {
    return res.status(statusCode.UNAUTHORIZED).json(err);
  }

  const error = validationResult(req);
  if (!error.isEmpty()) {
    return res.status(statusCode.BAD_REQUEST).json({
      message: "Erreur dans la requête!",
      status: status.ERROR,
      statusCode: statusCode.BAD_REQUEST,
      error: error.array(),
    });
  }
  const { name, email, password, role } = req.body;

  const newUser = {
    name,
    email,
    password,
    role,
  };

  connection.query(usersQueries.insertQuery, newUser, (err, insertResult) => {
    if (err) {
      if (err.code === "ER_DUP_ENTRY") {
        console.log("Un utilisateur avec ce mail existe déjà!");
        return res
          .status(409)
          .json({ message: "Un utilisateur avec ce mail existe déjà!" });
      } else {
        return res.status(statusCode.INTERNAL_SERVER_ERROR).json({
          message: "Erreur lors de l'ajout d'un utilisateur",
          status: status.ERROR,
          statusCode: statusCode.INTERNAL_SERVER_ERROR,
        });
      }
    }
    connection.query(
      usersQueries.selectOneByIdQuery,
      insertResult.insertId,
      (err, userResult) => {
        if (err) {
          return res.status(statusCode.INTERNAL_SERVER_ERROR).json({
            message: "Erreur lors de la récupération de l'utilisateur ajouté",
            status: status.ERROR,
            statusCode: statusCode.INTERNAL_SERVER_ERROR,
          });
        }
        const user = {
          id: userResult[0].id,
          name: userResult[0].name,
          email: userResult[0].email,
          role: userResult[0].role,
        };
        return res.status(statusCode.CREATED).json({
          message: "Utilisateur créé avec succès",
          status: status.SUCCESS,
          statusCode: statusCode.CREATED,
          data: user,
        });
      }
    );
  });
};

module.exports = { login, register };
