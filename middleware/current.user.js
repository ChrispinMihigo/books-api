const jwt = require("jsonwebtoken");
const dotenv = require("dotenv");
dotenv.config();

const currentUser = (req, res, next) => {
  if (!req.headers["authorization"]) {
    return next();
  }

  try {
    const token = req.headers["authorization"].split(" ")[1];
    const paylod = jwt.verify(token, process.env.JWT_KEY);
    req.currentUser = paylod;
  } catch (err) {
    console.log("Erreur lors de la l'authentification: ", err);
  }

  next();
};

module.exports = { currentUser };
