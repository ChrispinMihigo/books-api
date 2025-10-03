const { validationResult } = require("express-validator");
const {
  connection,
  booksQueries,
  transactionQueries,
  usersQueries,
} = require("../data/db.js");
const {
  status,
  messages,
  statusCode,
  getDifferences,
} = require("../help/help.js");
const {
  isLite,
  isPremium,
  isAdmin,
} = require("../validators/auth.validator.js");

const showAllbooks = (req, res) => {
  const userData = req.currentUser;
  const err = isLite(userData);
  if (err) {
    return res.status(statusCode.UNAUTHORIZED).json(err);
  }
  connection.query(booksQueries.selectAllQuery, (err, books) => {
    if (err) {
      return res.status(statusCode.INTERNAL_SERVER_ERROR).json({
        message: "Erreur lors de la récupération des livres!",
        status: status.ERROR,
        statusCode: statusCode.INTERNAL_SERVER_ERROR,
      });
    }
    if (!books || books.length === 0)
      return res.status(statusCode.NOT_FOUND).json({
        message: "Aucun livre trouvé!",
        status: status.ERROR,
        statusCode: statusCode.NOT_FOUND,
      });

    let processed = 0;
    const resBooks = [];

    books.forEach((book) => {
      connection.query(
        usersQueries.selectOneByIdQuery,
        book.user_id,
        (err, userResult) => {
          if (err) {
            return res.status(statusCode.INTERNAL_SERVER_ERROR).json({
              message: "Erreur lors de la récupération de l' utilisateur!",
              status: status.ERROR,
              statusCode: statusCode.INTERNAL_SERVER_ERROR,
            });
          }
          if (!userResult || userResult.length === 0) {
            return res.status(statusCode.NOT_FOUND).json({
              message: "Utilisateur non trouvé!",
              status: status.ERROR,
              statusCode: statusCode.NOT_FOUND,
            });
          }
          const user = {
            id: userResult[0].id,
            name: userResult[0].name,
            email: userResult[0].email,
            role: userResult[0].role,
          };
          // console.log(book);
          // console.log(user);

          resBooks.push({
            ...book,
            user: {
              id: userResult[0].id,
              name: userResult[0].name,
              email: userResult[0].email,
              role: userResult[0].role,
            },
          });

          processed++;
          if (processed === books.length) {
            return res.status(statusCode.OK).json({
              message: "Liste de tous les livres",
              status: status.SUCCESS,
              statusCode: statusCode.OK,
              data: resBooks,
            });
          }
        }
      );
    });
  });
};

const showOneBook = (req, res) => {
  const userData = req.currentUser;
  const err = isLite(userData);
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

  const id = req.params.id;

  connection.query(booksQueries.selectOneByIdQuery, id, (err, bookResult) => {
    if (err) {
      return res.status(statusCode.INTERNAL_SERVER_ERROR).json({
        message: "Erreur lors de la récupération du livre à afficher",
        status: status.ERROR,
        statusCode: statusCode.INTERNAL_SERVER_ERROR,
      });
    }
    if (!bookResult || bookResult.length === 0) {
      return res.status(statusCode.NOT_FOUND).json({
        message: "Livre non trouvé!",
        status: status.ERROR,
        statusCode: statusCode.NOT_FOUND,
      });
    }
    const book = bookResult[0];
    return res.status(statusCode.OK).json({
      message: "Livre trouvé!",
      status: status.SUCCESS,
      statusCode: statusCode.OK,
      data: book,
    });
  });
};

const addBook = (req, res) => {
  const userData = req.currentUser;
  const err = isPremium(userData);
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

  const { title, author, publishedDate, pages, genre, numberOfCopies } =
    req.body;

  const numberOfCopiesValue = numberOfCopies
    ? numberOfCopies
    : numberOfCopies === 0
    ? numberOfCopies
    : 1;

  connection.query(
    booksQueries.selectOneByTitleQuery,
    title,
    (err, existingBooks) => {
      if (err) {
        return res.status(statusCode.INTERNAL_SERVER_ERROR).json({
          message: "Erreur lors de la récupération du livre ajouté!",
          status: status.ERROR,
          statusCode: statusCode.INTERNAL_SERVER_ERROR,
        });
      }

      // Verification de l'existance du livre qu'on veut ajouter
      if (!existingBooks || existingBooks.length === 0) {
        const newBook = {
          title,
          author,
          publishedDate,
          pages,
          genre,
          numberOfCopies: numberOfCopiesValue,
          status: numberOfCopiesValue > 0 ? "available" : "unavailable",
          user_id: userData.id,
        };

        // Création du livre si aucun livre avec le même titre n'est dans la base de données
        connection.query(
          booksQueries.insertQuery,
          newBook,
          (err, isnsertResult) => {
            if (err) {
              return res.status(statusCode.INTERNAL_SERVER_ERROR).json({
                message: "Erreur lors de l'insertion du livre!",
                status: status.ERROR,
                statusCode: statusCode.INTERNAL_SERVER_ERROR,
              });
            }

            // Récupération du livre ajouté
            connection.query(
              booksQueries.selectOneByIdQuery,
              isnsertResult.insertId,
              (err, bookAdded) => {
                if (err) {
                  return res.status(statusCode.INTERNAL_SERVER_ERROR).json({
                    message: "Erreur lors de la récupération du livre ajouté!",
                    status: status.ERROR,
                    statusCode: statusCode.INTERNAL_SERVER_ERROR,
                  });
                }
                return res.status(statusCode.CREATED).json({
                  message: "Livre créé avec succès!",
                  status: status.SUCCESS,
                  statusCode: statusCode.CREATED,
                  data: bookAdded[0],
                });
              }
            );
          }
        );
      } else {
        // verifier que l'utillisateur qui veut modifier le livre est celui qui l'a crée
        // if (
        //   userData.role === "premium" &&
        //   userData.id !== existingBooks[0].user_id
        // ) {
        //   return res.status(statusCode.UNAUTHORIZED).json({
        //     message:
        //       "Ce livre existe déjà et vous n'êtes pas autorisé à le modifier car vous ne l'avez pas créé!",
        //     status: status.ERROR,
        //     statusCode: statusCode.UNAUTHORIZED,
        //   });
        // }

        const existingBook = existingBooks[0];

        existingBook.numberOfCopies += numberOfCopiesValue;

        const newValuesExistingBook = {
          numberOfCopies: existingBook.numberOfCopies,
          status: existingBook.numberOfCopies > 0 ? "available" : "unavailable",
        };
        const id = existingBook.id;

        connection.query(
          booksQueries.updateOneByIdQuery,
          [newValuesExistingBook, id],
          (err) => {
            if (err) {
              return res.status(statusCode.INTERNAL_SERVER_ERROR).json({
                message: "Erreur lors de la mise à jour du livre existant!",
                status: status.ERROR,
                statusCode: statusCode.INTERNAL_SERVER_ERROR,
              });
            }
            connection.query(
              booksQueries.selectOneByIdQuery,
              id,
              (err, existingBookUpdated) => {
                if (err) {
                  return res.status(statusCode.INTERNAL_SERVER_ERROR).json({
                    message: "Erreur lors de la récupération du livre modifié!",
                    status: status.ERROR,
                    statusCode: statusCode.INTERNAL_SERVER_ERROR,
                  });
                }
                return res.status(statusCode.OK).json({
                  message:
                    "Livre existant! Nombre des copies augmenté avec succès!",
                  status: status.SUCCESS,
                  statusCode: statusCode.OK,
                  data: existingBookUpdated[0],
                });
              }
            );
          }
        );
      }
    }
  );
};

const updateBook = (req, res) => {
  const userData = req.currentUser;
  const err = isPremium(userData);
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

  const id = req.params.id;

  // requête pour récupérer le livre qu'on veut modifer et verifer s'il existe
  connection.query(
    booksQueries.selectOneByIdQuery,
    id,
    (err, bookBeforeUpdates) => {
      if (err) {
        return res.status(statusCode.INTERNAL_SERVER_ERROR).json({
          message:
            "Erreur lors de la récupération de l'id de l'utilisatuer createur du livre!",
          status: status.ERROR,
          statusCode: statusCode.INTERNAL_SERVER_ERROR,
        });
      }
      if (!bookBeforeUpdates || bookBeforeUpdates.length === 0)
        return res.status(statusCode.NOT_FOUND).json({
          message: "Livre non trouvé!",
          status: status.ERROR,
          statusCode: statusCode.NOT_FOUND,
        });

      const bookBeforeUpdate = bookBeforeUpdates[0];

      // verifier que l'utillisateur qui veut modifier le livre est celui qui l'a créer
      if (
        userData.role === "premium" &&
        userData.id !== bookBeforeUpdate.user_id
      ) {
        return res.status(statusCode.UNAUTHORIZED).json({
          message:
            "Vous n'êtes pas autorisé à modifier ce livre car vous ne l'avez pas créé!",
          status: status.ERROR,
          statusCode: statusCode.UNAUTHORIZED,
        });
      }

      const { title, author, publishedDate, pages, genre, numberOfCopies } =
        req.body;

      const numberOfCopiesValue = numberOfCopies
        ? numberOfCopies
        : numberOfCopies === 0
        ? numberOfCopies
        : 1;

      const bookStatus = numberOfCopiesValue > 0 ? "available" : "unavailable";

      const newValues = {};

      newValues.title = title ? title : bookBeforeUpdate.title;
      newValues.author = author ? author : bookBeforeUpdate.author;
      newValues.publishedDate = publishedDate
        ? publishedDate
        : bookBeforeUpdate.publishedDate;
      newValues.pages = pages ? pages : bookBeforeUpdate.pages;
      newValues.genre = genre ? genre : bookBeforeUpdate.genre;
      newValues.numberOfCopies = numberOfCopiesValue;
      newValues.status = bookStatus;

      // requête pour mettre à jour le livre
      connection.query(
        booksQueries.updateOneByIdQuery,
        [newValues, id],
        (err) => {
          if (err) {
            return res.status(statusCode.INTERNAL_SERVER_ERROR).json({
              message: "Erreur lors de la mise à jour du livre!",
              status: status.ERROR,
              statusCode: statusCode.INTERNAL_SERVER_ERROR,
            });
          }

          // pour récupérer le livre après la mise à jour afin d'identifier les valeurs modifiées
          connection.query(
            booksQueries.selectOneByIdQuery,
            id,
            (err, bookAfterUpdate) => {
              if (err) {
                return res.status(statusCode.INTERNAL_SERVER_ERROR).json({
                  message: "Erreur lors de la récupération du livre modifié!",
                  status: status.ERROR,
                  statusCode: statusCode.INTERNAL_SERVER_ERROR,
                });
              }

              // vérification et récupération des valeurs mise à jour
              const valuesUpdated = getDifferences(
                bookBeforeUpdate,
                bookAfterUpdate[0],
                id
              );
              if (!valuesUpdated || !Object.keys(valuesUpdated).length)
                return res.status(statusCode.OK).json({
                  message: "Aucune valeur modifiée!",
                  status: status.SUCCESS,
                  statusCode: statusCode.OK,
                });
              return res.status(statusCode.OK).json({
                message: "Details du livre modifiés avec succès!",
                status: status.SUCCESS,
                statusCode: statusCode.OK,
                data: valuesUpdated,
              });
            }
          );
        }
      );
    }
  );
};

const deleteOneBook = (req, res) => {
  const userData = req.currentUser;
  const err = isPremium(userData);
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

  const id = req.params.id;
  connection.query(booksQueries.selectOneByIdQuery, id, (err, book) => {
    if (err) {
      return res.status(statusCode.INTERNAL_SERVER_ERROR).json({
        message:
          "Erreur lors de la récupération d'un livre avant sa suppression",
        status: status.ERROR,
        statusCode: statusCode.INTERNAL_SERVER_ERROR,
      });
    }
    if (!book || book.length === 0)
      return res.status(statusCode.NOT_FOUND).json({
        message: "Livre non trouvé!",
        status: status.ERROR,
        statusCode: statusCode.NOT_FOUND,
      });
    if (userData.role === "premium" && userData.id !== book[0].user_id) {
      return res.status(statusCode.UNAUTHORIZED).json({
        message:
          "Vous n'êtes pas autorisé à supprimer ce livre car vous ne l'avez pas créé!",
        status: status.ERROR,
        statusCode: statusCode.UNAUTHORIZED,
      });
    }
    connection.query(booksQueries.deleteOneByIdQuery, id, (err) => {
      if (err) {
        return res.status(statusCode.INTERNAL_SERVER_ERROR).json({
          message: "Erreur lors de la suppression d'un livre!",
          status: status.ERROR,
          statusCode: statusCode.INTERNAL_SERVER_ERROR,
        });
      }
      return res.status(statusCode.OK).json({
        message: "Livre supprimé avec succès!",
        status: status.SUCCESS,
        statusCode: statusCode.OK,
        data: book[0],
      });
    });
  });
};

const showBooksByStatus = (req, res) => {
  const userData = req.currentUser;
  const err = isLite(userData);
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
  const bookStatus = req.params.status;
  let stautsName = "";
  switch (bookStatus) {
    case "available":
      stautsName = "disponibles";
      break;
    case "borrowed":
      stautsName = "empruntés";
      break;
    case "unavailable":
      stautsName = "non disponibles";
      break;
  }
  connection.query(
    booksQueries.selectByStatusQuery,
    bookStatus,
    (err, books) => {
      if (err) {
        return res.status(statusCode.INTERNAL_SERVER_ERROR).json({
          message: "Erreur lors de la récupération des livres!",
          status: status.ERROR,
          statusCode: statusCode.INTERNAL_SERVER_ERROR,
        });
      }
      if (!books || books.length === 0)
        return res.status(statusCode.NOT_FOUND).json({
          message: `Aucun livre ${stautsName} trouvé!`,
          status: status.ERROR,
          statusCode: statusCode.NOT_FOUND,
        });
      return res.status(statusCode.OK).json({
        message: `Liste des livres ${stautsName}`,
        status: status.SUCCESS,
        statusCode: statusCode.OK,
        data: books,
      });
    }
  );
};

const showBookTransactions = (req, res) => {
  const userData = req.currentUser;
  const err = isPremium(userData);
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
  const id = req.params.id;

  connection.query(booksQueries.selectOneByIdQuery, id, (err, bookResult) => {
    if (err) {
      return res.status(statusCode.INTERNAL_SERVER_ERROR).json({
        message: "Erreur lors de la récupération du livre à afficher",
        status: status.ERROR,
        statusCode: statusCode.INTERNAL_SERVER_ERROR,
      });
    }
    if (!bookResult || bookResult.length === 0) {
      return res.status(statusCode.NOT_FOUND).json({
        message: "Livre non trouvé!",
        status: status.ERROR,
        statusCode: statusCode.NOT_FOUND,
      });
    }
    connection.query(
      transactionQueries.selectAllByBookQuery,
      id,
      (err, transactions) => {
        if (err) {
          return res.status(statusCode.INTERNAL_SERVER_ERROR).json({
            message: "Erreur lors de la récupération des transactions!",
            status: status.ERROR,
            statusCode: statusCode.INTERNAL_SERVER_ERROR,
          });
        }
        if (!transactions || transactions.length === 0)
          return res.status(statusCode.NOT_FOUND).json({
            message: "Aucune transactions trouvé!",
            status: status.ERROR,
            statusCode: statusCode.NOT_FOUND,
          });
        return res.status(statusCode.OK).json({
          message: "Liste de toutes les transactions",
          status: status.SUCCESS,
          statusCode: statusCode.OK,
          data: transactions,
        });
      }
    );
  });
};

const checkAvailability = (req, res) => {
  const userData = req.currentUser;
  const err = isLite(userData);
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

  const id = req.params.id;

  connection.query(booksQueries.selectOneByIdQuery, id, (err, bookResult) => {
    if (err) {
      return res.status(statusCode.INTERNAL_SERVER_ERROR).json({
        message: "Erreur lors de la récupération du livre à afficher",
        status: status.ERROR,
        statusCode: statusCode.INTERNAL_SERVER_ERROR,
      });
    }
    if (!bookResult || bookResult.length === 0) {
      return res.status(statusCode.NOT_FOUND).json({
        message: "Livre non trouvé!",
        status: status.ERROR,
        statusCode: statusCode.NOT_FOUND,
      });
    }
    const book = bookResult[0];
    const showValues = {
      id,
      numberOfCopies: book.numberOfCopies,
      status: book.status,
      isAvailable: book.status === "available",
    };
    return res.status(statusCode.OK).json({
      message: "Livre trouvé!",
      status: status.SUCCESS,
      statusCode: statusCode.OK,
      data: showValues,
    });
  });
};

module.exports = {
  showAllbooks,
  showBooksByStatus,
  showOneBook,
  addBook,
  updateBook,
  deleteOneBook,
  showBookTransactions,
  checkAvailability,
};
