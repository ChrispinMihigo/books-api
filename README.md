# Documentation de l'API GMS

Bienvenue sur la documentation de l'API GMS, votre partenaire logistique fiable[cite: 1, 2]. Ce document fournit une description détaillée de tous les endpoints disponibles.

---

## Endpoints de l'API

### Authentification

| Endpoint             | Méthode | Données Requises (Body)           | Corps de Réponse Attendu            | Description                                          |
| -------------------- | ------- | --------------------------------- | ----------------------------------- | ---------------------------------------------------- |
| `/api/auth/register` | `POST`  | `{ name, email, password, role }` | `{ id, name, email, role }`         | Inscrire un nouvel utilisateu.                       |
| `/api/auth/login`    | `POST`  | `{ email, password }`             | `{token, user: { id, name, role }}` | Se connecter et recevoir un token d'authentificatio. |

---

### Utilisateurs (Users)

| Endpoint          | Méthode  | Données Requises (Body)               | Corps de Réponse Attendu             | Description                                      |
| ----------------- | -------- | ------------------------------------- | ------------------------------------ | ------------------------------------------------ |
| `/api/users`      | `GET`    | Aucune                                | `[{id, name, email, role })`         | Obtenir tous les utilisateurs (admin uniquement. |
| `/api/users/{id}` | `GET`    | Aucune                                | `{ id, name, email, role }`          | Obtenir un utilisateur par I.                    |
| `/api/users/{id}` | `PUT`    | `{ name?, email?, password?, role? }` | `{ id, name, email, role }`          | Modifier les détails d'un utilisateu.            |
| `/api/users/{id}` | `DELETE` | Aucune                                | `{message: "Utilisateur supprimé" }` | Supprimer un utilisateu.                         |

---

### Livres (Books)

| Endpoint                       | Méthode  | Données Requises (Body)                                           | Corps de Réponse Attendu                                  | Description                                                 |
| ------------------------------ | -------- | ----------------------------------------------------------------- | --------------------------------------------------------- | ----------------------------------------------------------- |
| `/api/books`                   | `POST`   | `{publishedDate, pages, genre, status, numberOfCopies, used_id }` | `${id,...}`                                               | Créer un nouveau livr.                                      |
| `/api/books`                   | `GET`    | Aucune                                                            | `[ { id, genre, status, ...}]`                            | Lister tous les livre.                                      |
| `/api/books/{id}`              | `GET`    | Aucune                                                            | `{ id, genre, status, ... }`                              | Obtenir un livre par ID.                                    |
| `/api/books/{id}`              | `PUT`    | `{genre?, pages?, status?, numberOfCopies? }`                     | `{ id, updated fields }`                                  | Modifier les détails d'un livre.                            |
| `/api/books/{id}`              | `DELETE` | Aucune                                                            | `{ message: "Livre supprimé" }`                           | Supprimer un livre.                                         |
| `/api/books/available`         | `GET`    | Aucune                                                            | `[{id, title, status: "available"}]`                      | Lister les livres disponibles.                              |
| `/api/books/borrowed`          | `GET`    | Aucune                                                            | `[{id, title, status: "borrowed"}]`                       | Lister les livres empruntés.                                |
| `/api/books/unavailable`       | `GET`    | Aucune                                                            | `[ { id, title, status: "unavailable"}]`                  | Lister les livres non disponibles.                          |
| `/api/users/{id}/books`        | `GET`    | Aucune                                                            | `[{book_id, status, transaction_id}]`                     | Lister les livres empruntés ou réservés par un utilisateur. |
| `/api/books/{id}/availability` | `GET`    | Aucune                                                            | `{ id, numberOfCopies, status, isAvailable: true/false }` | Vérifier la disponibilité d'un livre.                       |

---

### Transactions

| Endpoint                            | Méthode  | Données Requises (Body)                                                                          | Corps de Réponse Attendu                                 | Description                                                    |
| ----------------------------------- | -------- | ------------------------------------------------------------------------------------------------ | -------------------------------------------------------- | -------------------------------------------------------------- |
| `/api/transactions`                 | `POST`   | `{bookedDate, returned Date?, numberOfCopies, comment?, status, used_id, book_id, booked_to_id}` | `{ id, ...}`                                             | Créer une nouvelle transaction.                                |
| `/api/transactions`                 | `GET`    | Aucune                                                                                           | `[ { id, book_id, used_id, status, ...}]`                | Lister toutes les transactions.                                |
| `/api/transactions/{id}`            | `GET`    | Aucune                                                                                           | `{ id, book_id, used_id, status, ... }`                  | Obtenir une transaction par ID.                                |
| `/api/transactions/{id}`            | `PUT`    | `{returnedDate?, status?, comment?}`                                                             | `{ id, updated fields }`                                 | Modifier une transaction.                                      |
| `/api/transactions/{id}`            | `DELETE` | Aucune                                                                                           | `{ message: "Transaction supprimée" }`                   | Supprimer une transaction.                                     |
| `/api/users/{id}/transactions`      | `GET`    | Aucune                                                                                           | `[{ id, book_id, status}]`                               | Lister toutes les transactions d'un utilisateur.               |
| `/api/books/{id}/transactions`      | `GET`    | Aucune                                                                                           | `[ { id, used_id, bookedDate}]`                          | Lister toutes les transactions liées à un livre.               |
| `/api/transactions/status/{status}` | `GET`    | Aucune                                                                                           | `[{ id, book_id, status } ]`                             | Filtrer les transactions par statut (ongoing, returned, lost). |
| `/api/transactions/return`          | `POST`   | `{transactionld, returned Date }`                                                                | `{ message: "Livre retourné avec succès", transaction }` | Marquer une transaction comme retournée.                       |

---

### Rôles (Roles)

| Endpoint     | Méthode | Données Requises (Body) | Corps de Réponse Attendu        | Description                   |
| ------------ | ------- | ----------------------- | ------------------------------- | ----------------------------- |
| `/api/roles` | `GET`   | Aucune                  | `[ "admin", "premium", "lite"]` | Lister les rôles disponibles. |
