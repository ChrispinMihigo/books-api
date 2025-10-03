const express = require("express");
const app = express();
const port = 3000;

app.use(express.json());

const messages = [];

app.get("/", (req, res) => {
  res.send("Bienvenu sur la page d'acceuil avec express!");
});

app.get("/a-propos", (req, res) => {
  res.send("Ceci est la page 'A propos' de notre application express.");
});

app.get("/api/utilisateurs", (req, res) => {
  const { nom, age } = req.query;
  res.json({ message: "Informations utilisateur", nom, age });
});

app.post("/api/nouveaumessage", (req, res) => {
  const nouveauMessage = req.body;
  messages.push(nouveauMessage);
  res
    .status(201)
    .json({ message: "Mesage reçu et stocké avec express !", nouveauMessage });
  console.log(`Nouveau message reçu (Express) : ${nouveauMessage}`);
});

app.get("/api/messages", (req, res) => {
  res.json(messages);
});

app.use((req, res, next) => {
  res.status(404).send("Page non trouvée avec Express");
});

app.listen(port, () => {
  console.log(`Le serveur Express ecoute sur ${port}`);
});
