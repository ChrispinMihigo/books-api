const { validationResult } = require("express-validator");
const {
  connection,
  transactionQueries,
  booksQueries,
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

const addTransaction = (req, res) => {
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

  const { bookedDate, returnedDate, comment, booked_to_id, book_id } = req.body;

  // requête pour récupérer l'utilisateur qui veut emprunter un livre et verifer s'il existe
  connection.query(
    usersQueries.selectOneByIdQuery,
    booked_to_id,
    (err, userResult) => {
      if (err) {
        return res.status(statusCode.INTERNAL_SERVER_ERROR).json({
          message: "Erreur lors de la récupération des utilisateurs!",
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
      connection.query(
        booksQueries.selectOneByIdQuery,
        book_id,
        (err, bookResult) => {
          if (err) {
            return res.status(statusCode.INTERNAL_SERVER_ERROR).json({
              message: "Erreur lors de la récupération du livre",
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
          if (book.numberOfCopies === 0)
            return res.status(statusCode.NOT_FOUND).json({
              message: "Plus d'exmplaire disponible!",
              status: status.ERROR,
              statusCode: statusCode.NOT_FOUND,
            });
          book.numberOfCopies = book.numberOfCopies - 1;

          if (book.numberOfCopies === 0) book.status = "unavailable";

          const valueAfterBorrow = {
            numberOfCopies: book.numberOfCopies,
            status: book.status,
          };

          connection.query(
            booksQueries.updateOneByIdQuery,
            [valueAfterBorrow, book.id],
            (err) => {
              if (err) {
                return res.status(statusCode.INTERNAL_SERVER_ERROR).json({
                  message: "Erreur lors de la mise à jour du livre!",
                  status: status.ERROR,
                  statusCode: statusCode.INTERNAL_SERVER_ERROR,
                });
              }
              const user_id = userData.id;

              const newtransaction = {
                bookedDate,
                returnedDate,
                numberOfCopies: 1,
                comment,
                status: "ongoing",
                user_id,
                booked_to_id,
                book_id,
              };

              connection.query(
                transactionQueries.insertQuery,
                newtransaction,
                (err, isnsertResult) => {
                  if (err) {
                    return res.status(statusCode.INTERNAL_SERVER_ERROR).json({
                      message: "Erreur lors de l'insertion de la transaction!",
                      status: status.ERROR,
                      statusCode: statusCode.INTERNAL_SERVER_ERROR,
                    });
                  }
                  connection.query(
                    transactionQueries.selectOneByIdQuery,
                    isnsertResult.insertId,
                    (err, transaction) => {
                      if (err) {
                        return res
                          .status(statusCode.INTERNAL_SERVER_ERROR)
                          .json({
                            message:
                              "Erreur lors de la récupération de la transaction ajouté!",
                            status: status.ERROR,
                            statusCode: statusCode.INTERNAL_SERVER_ERROR,
                          });
                      }
                      return res.status(statusCode.CREATED).json({
                        message: "Transaction créé avec succès!",
                        status: status.SUCCESS,
                        statusCode: statusCode.CREATED,
                        data: transaction[0],
                      });
                    }
                  );
                }
              );
            }
          );
        }
      );
    }
  );
};

const showAllTransactions = (req, res) => {
  const userData = req.currentUser;
  const err = isLite(userData);
  if (err) {
    return res.status(statusCode.UNAUTHORIZED).json(err);
  }

  const id = userData.id;

  const selectByUserQuery =
    userData.role === "admin"
      ? transactionQueries.selectAllDetailledQuery
      : userData.role === "premium"
      ? transactionQueries.selectAllDetailledPremiumQuery
      : transactionQueries.selectAllDetailledLiteQuery;

  connection.query(selectByUserQuery, [id, id], (err, transactions) => {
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
  });
};

const showOneTransaction = (req, res) => {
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

  connection.query(
    transactionQueries.selectOneByIdQuery,
    id,
    (err, transactionBeforeApdateResult) => {
      if (err) {
        return res.status(statusCode.INTERNAL_SERVER_ERROR).json({
          message: "Erreur lors de la récupération de la transaction",
          status: status.ERROR,
          statusCode: statusCode.INTERNAL_SERVER_ERROR,
        });
      }
      if (
        !transactionBeforeApdateResult ||
        transactionBeforeApdateResult.length === 0
      ) {
        return res.status(statusCode.NOT_FOUND).json({
          message: "Transaction non trouvé!",
          status: status.ERROR,
          statusCode: statusCode.NOT_FOUND,
        });
      }
      const transaction = transactionBeforeApdateResult[0];
      return res.status(statusCode.OK).json({
        message: "Transaction trouvé!",
        status: status.SUCCESS,
        statusCode: statusCode.OK,
        data: transaction,
      });
    }
  );
};

const updateTansaction = (req, res) => {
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
  const { returnedDate, comment } = req.body;

  const statusTransactions = req.body.status;

  // requête pour récupérer la transaction qu'on veut mettre à jour si elle existe
  connection.query(
    transactionQueries.selectOneByIdQuery,
    id,
    (err, transactionBeforeApdateResult) => {
      if (err) {
        return res.status(statusCode.INTERNAL_SERVER_ERROR).json({
          message: "Erreur lors de la récupération de la transaction!",
          status: status.ERROR,
          statusCode: statusCode.INTERNAL_SERVER_ERROR,
        });
      }
      if (
        !transactionBeforeApdateResult ||
        transactionBeforeApdateResult.length === 0
      ) {
        return res.status(statusCode.NOT_FOUND).json({
          message: "Transaction non trouvé!",
          status: status.ERROR,
          statusCode: statusCode.NOT_FOUND,
        });
      }
      if (
        transactionBeforeApdateResult[0].status === "returned" ||
        transactionBeforeApdateResult[0].status === "lost"
      ) {
        return res.status(statusCode.NOT_FOUND).json({
          message: "Transaction déjà modifiée!",
          status: status.ERROR,
          statusCode: statusCode.NOT_FOUND,
        });
      }

      const newValuesTransaction = {
        returnedDate,
        comment,
        status: statusTransactions,
      };

      // requête pour mettre à jour la transaction avec les nouvelles valeurs
      connection.query(
        transactionQueries.updateOneByIdQuery,
        [newValuesTransaction, id],
        (err) => {
          if (err) {
            return res.status(statusCode.INTERNAL_SERVER_ERROR).json({
              message: "Erreur lors de la mise à jour de la transaction",
              status: status.ERROR,
              statusCode: statusCode.INTERNAL_SERVER_ERROR,
            });
          }
          const book_id = transactionBeforeApdateResult[0].book_id;

          // requête pour récupérer le livre concerné par la transaction
          connection.query(
            booksQueries.selectOneByIdQuery,
            book_id,
            (err, bookResult) => {
              if (err) {
                return res.status(statusCode.INTERNAL_SERVER_ERROR).json({
                  message: "Erreur lors de la récupération du livre à modifié!",
                  status: status.ERROR,
                  statusCode: statusCode.INTERNAL_SERVER_ERROR,
                });
              }
              const book = bookResult[0];
              if (statusTransactions === "returned") {
                book.numberOfCopies++;
                book.status =
                  book.numberOfCopies > 0 ? "available" : "unavailable";
              }

              const valueAfterBorrow = {
                numberOfCopies: book.numberOfCopies,
                status: book.status,
              };

              // requête pour mettre à jour les valeurs du livre appropriées
              connection.query(
                booksQueries.updateOneByIdQuery,
                [valueAfterBorrow, book.id],
                (err) => {
                  if (err) {
                    return res.status(statusCode.INTERNAL_SERVER_ERROR).json({
                      message: "Erreur lors de la mise à jour du livre!",
                      status: status.ERROR,
                      statusCode: statusCode.INTERNAL_SERVER_ERROR,
                    });
                  }

                  // requête pour récuperer la transaction après sa mise à jour et verifier les valeurs mis à jour
                  connection.query(
                    transactionQueries.selectOneByIdQuery,
                    id,
                    (err, transactionAfterUpdateResult) => {
                      if (err) {
                        return res
                          .status(statusCode.INTERNAL_SERVER_ERROR)
                          .json({
                            message:
                              "Erreur lors de la récupération de la transaction mise à jour!",
                            status: status.ERROR,
                            statusCode: statusCode.INTERNAL_SERVER_ERROR,
                          });
                      }

                      // vérification et récupération des valeurs mise à jour
                      const valuesUpdated = getDifferences(
                        transactionBeforeApdateResult[0],
                        transactionAfterUpdateResult[0],
                        id
                      );
                      if (!valuesUpdated || !Object.keys(valuesUpdated).length)
                        return res.status(statusCode.OK).json({
                          message: "Aucune valeur modifiée!",
                          status: status.SUCCESS,
                          statusCode: statusCode.OK,
                        });

                      return res.status(statusCode.OK).json({
                        message: "Transaction modifiée avec succès!",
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
        }
      );
    }
  );
};

const deleteOneTransaction = (req, res) => {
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

  const id = req.params.id;
  connection.query(
    transactionQueries.selectOneByIdQuery,
    id,
    (err, transactionBeforeDelete) => {
      if (err) {
        return res.status(statusCode.INTERNAL_SERVER_ERROR).json({
          message:
            "Erreur lors de la récupération de la transaction avant sa suppression",
          status: status.ERROR,
          statusCode: statusCode.INTERNAL_SERVER_ERROR,
        });
      }
      if (!transactionBeforeDelete || transactionBeforeDelete.length === 0)
        return res.status(statusCode.NOT_FOUND).json({
          message: "Transaction non trouvée!",
          status: status.ERROR,
          statusCode: statusCode.NOT_FOUND,
        });

      connection.query(transactionQueries.deleteOneByIdQuery, id, (err) => {
        if (err) {
          return res.status(statusCode.INTERNAL_SERVER_ERROR).json({
            message: "Erreur lors de la suppression d'une transaction!",
            status: status.ERROR,
            statusCode: statusCode.INTERNAL_SERVER_ERROR,
          });
        }
        return res.status(statusCode.OK).json({
          message: "Transaction supprimée avec succès!",
          status: status.SUCCESS,
          statusCode: statusCode.OK,
          data: transactionBeforeDelete[0],
        });
      });
    }
  );
};

const showTransactionsByStatus = (req, res) => {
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

  const statusTransaction = req.params.status;

  connection.query(
    transactionQueries.selectAllDetailledByStatusQuery,
    statusTransaction,
    (err, transactions) => {
      if (err) {
        return res.status(statusCode.INTERNAL_SERVER_ERROR).json({
          message: "Erreur lors de la récupération de la transaction",
          status: status.ERROR,
          statusCode: statusCode.INTERNAL_SERVER_ERROR,
        });
      }
      if (!transactions || transactions.length === 0) {
        return res.status(statusCode.NOT_FOUND).json({
          message: "Aucune transaction trouvé!",
          status: status.ERROR,
          statusCode: statusCode.NOT_FOUND,
        });
      }

      return res.status(statusCode.OK).json({
        message: "Transactions trouvé!",
        status: status.SUCCESS,
        statusCode: statusCode.OK,
        data: transactions,
      });
    }
  );
};

const markReturnedTransaction = (req, res) => {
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

  const { transaction_id, returnedDate } = req.body;

  // requête pour récupérer la transaction qu'on veut mettre à jour si elle existe
  connection.query(
    transactionQueries.selectOneByIdQuery,
    transaction_id,
    (err, transactionBeforeApdateResult) => {
      if (err) {
        return res.status(statusCode.INTERNAL_SERVER_ERROR).json({
          message: "Erreur lors de la récupération de la transaction!",
          status: status.ERROR,
          statusCode: statusCode.INTERNAL_SERVER_ERROR,
        });
      }
      if (
        !transactionBeforeApdateResult ||
        transactionBeforeApdateResult.length === 0
      ) {
        return res.status(statusCode.NOT_FOUND).json({
          message: "Transaction non trouvé!",
          status: status.ERROR,
          statusCode: statusCode.NOT_FOUND,
        });
      }
      if (transactionBeforeApdateResult[0].status === "returned") {
        return res.status(statusCode.NOT_FOUND).json({
          message: "Livre déjà returné!",
          status: status.ERROR,
          statusCode: statusCode.NOT_FOUND,
        });
      }
      const statusTransactions = "returned";

      const newValuesTransaction = {
        returnedDate,
        status: statusTransactions,
      };

      // requête pour mettre à jour la transaction avec les nouvelles valeurs
      connection.query(
        transactionQueries.updateOneByIdQuery,
        [newValuesTransaction, transaction_id],
        (err) => {
          if (err) {
            console.log("Erreur lors de la mise à jour de la transaction", err);
            return res.status(statusCode.INTERNAL_SERVER_ERROR).json({
              message: "Erreur lors de la mise à jour de la transaction",
              status: status.ERROR,
              statusCode: statusCode.INTERNAL_SERVER_ERROR,
            });
          }
          const book_id = transactionBeforeApdateResult[0].book_id;

          // requête pour récupérer le livre concerné par la transaction
          connection.query(
            booksQueries.selectOneByIdQuery,
            book_id,
            (err, bookResult) => {
              if (err) {
                return res.status(statusCode.INTERNAL_SERVER_ERROR).json({
                  message: "Erreur lors de la récupération du livre à modifié!",
                  status: status.ERROR,
                  statusCode: statusCode.INTERNAL_SERVER_ERROR,
                });
              }
              const book = bookResult[0];
              if (statusTransactions === "returned") {
                book.numberOfCopies++;
                book.status =
                  book.numberOfCopies > 0 ? "available" : "unavailable";
              }

              const valueAfterBorrow = {
                numberOfCopies: book.numberOfCopies,
                status: book.status,
              };

              // requête pour mettre à jour les valeurs du livre appropriées
              connection.query(
                booksQueries.updateOneByIdQuery,
                [valueAfterBorrow, book.id],
                (err) => {
                  if (err) {
                    console.log(
                      "Erreur lors de la mise à jour du livre :",
                      err
                    );
                    return res.status(statusCode.INTERNAL_SERVER_ERROR).json({
                      message: "Erreur lors de la mise à jour du livre!",
                      status: status.ERROR,
                      statusCode: statusCode.INTERNAL_SERVER_ERROR,
                    });
                  }

                  // requête pour récuperer la transaction après sa mise à jour et verifier les valeurs mis à jour
                  connection.query(
                    transactionQueries.selectOneByIdQuery,
                    transaction_id,
                    (err, transactionAfterUpdateResult) => {
                      if (err) {
                        console.log(
                          "Erreur lors de la récupération de la transaction mise à jour :",
                          err
                        );
                        return res
                          .status(statusCode.INTERNAL_SERVER_ERROR)
                          .json({
                            message:
                              "Erreur lors de la récupération de la transaction mise à jour!",
                            status: status.ERROR,
                            statusCode: statusCode.INTERNAL_SERVER_ERROR,
                          });
                      }
                      return res.status(statusCode.OK).json({
                        message: "Livre retourné avec succès!",
                        status: status.SUCCESS,
                        statusCode: statusCode.OK,
                        data: transactionAfterUpdateResult[0],
                      });
                    }
                  );
                }
              );
            }
          );
        }
      );
    }
  );
};

module.exports = {
  addTransaction,
  showAllTransactions,
  showOneTransaction,
  updateTansaction,
  deleteOneTransaction,
  showTransactionsByStatus,
  markReturnedTransaction,
};
