const express = require("express");
const app = express();
const dotenv = require("dotenv");
const cors = require("cors");

const bookRoutes = require("./routes/book.routes.js");
const userRoutes = require("./routes/user.routes.js");
const authRoutes = require("./routes/auth.routes.js");
const transactionRoutes = require("./routes/transaction.routes.js");
const roleRoutes = require("./routes/role.routes.js");
const { connection } = require("./data/db.js");

dotenv.config();

app.use(express.json());
app.use(cors());

app.use("/api/books", bookRoutes);
app.use("/api/users", userRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/transactions", transactionRoutes);
app.use("/api/roles", roleRoutes);

app.use((req, res, next) => {
  res.status(404).json({
    status: 404,
    message: "Route non trouvée",
    path: req.originalUrl,
  });
});

const PORT = process.env.PORT || 3000;

connection.connect((err) => {
  if (err) {
    console.log("Erreur de connexion à la base de données :", err);
  } else {
    console.log("Connexion à la base de données réussie !");
    app.listen(PORT, () =>
      console.log(`Server running on http://localhost:${PORT}`)
    );
  }
});
