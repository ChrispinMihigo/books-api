const { validationResult } = require("express-validator");
const {
  connection,
  usersQueries,
  transactionQueries,
  booksQueries,
} = require("../data/db.js");
const {
  messages,
  status,
  statusCode,
  getDifferences,
} = require("../help/help.js");
const {
  isAdmin,
  isPremium,
  isLite,
} = require("../validators/auth.validator.js");

const showAllUser = (req, res) => {
  const userData = req.currentUser;
  const err = isAdmin(userData);
  if (err) {
    return res.status(statusCode.UNAUTHORIZED).json(err);
  }
  connection.query(usersQueries.selectAllQuery, (err, users) => {
    if (err) {
      return res.status(statusCode.INTERNAL_SERVER_ERROR).json({
        message: "Erreur lors de la récupération des utilisateurs",
        status: status.ERROR,
        statusCode: statusCode.INTERNAL_SERVER_ERROR,
      });
    }

    if (!users || users.length === 0)
      return res.status(statusCode.NOT_FOUND).json({
        message: "Aucun utilisateur trouvés",
        status: status.ERROR,
        statusCode: statusCode.NOT_FOUND,
      });

    return res.status(statusCode.OK).json({
      message: "Liste de tous les utilisateurs",
      status: status.SUCCESS,
      statusCode: statusCode.OK,
      data: users,
    });
    return res.status(statusCode.OK).json(users);
  });
};

const showOneUser = (req, res) => {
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

  connection.query(usersQueries.selectOneByIdQuery, id, (err, userResult) => {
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
    const user = {
      id: userResult[0].id,
      name: userResult[0].name,
      email: userResult[0].email,
      role: userResult[0].role,
    };
    return res.status(statusCode.OK).json({
      message: "Utilisateur trouvé!",
      status: status.SUCCESS,
      statusCode: statusCode.OK,
      data: user,
    });
  });
};

const updateUser = (req, res) => {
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
  const { name, email, password, role } = req.body;

  connection.query(
    usersQueries.selectOneByIdQuery,
    id,
    (err, userBeforeUpdates) => {
      if (err) {
        return res.status(statusCode.INTERNAL_SERVER_ERROR).json({
          message:
            "Erreur lors de la récupération de l'utilisateur à mettre à jour",
          status: status.ERROR,
          statusCode: statusCode.INTERNAL_SERVER_ERROR,
        });
      }
      if (!userBeforeUpdates || userBeforeUpdates.length === 0)
        return res.status(statusCode.NOT_FOUND).json({
          message: "Utilisateur non trouvé!",
          status: status.ERROR,
          statusCode: statusCode.NOT_FOUND,
        });

      const userBeforeUpdate = userBeforeUpdates[0];

      const newValues = {};
      // if (name) newValues.name = name;
      // if (email) newValues.email = email;
      // if (password) newValues.password = password;
      // if (role) newValues.role = role;
      newValues.name = name ? name : userBeforeUpdate.name;
      newValues.email = email ? email : userBeforeUpdate.email;
      newValues.password = password ? password : userBeforeUpdate.password;
      newValues.role = role ? role : userBeforeUpdate.role;

      connection.query(
        usersQueries.updateOneByIdQuery,
        [newValues, id],
        (err) => {
          if (err) {
            console.log(err);
            return res.status(statusCode.INTERNAL_SERVER_ERROR).json({
              message: "Erreur lors de la mise à jour d'un utilisateur",
              status: status.ERROR,
              statusCode: statusCode.INTERNAL_SERVER_ERROR,
            });
          }

          connection.query(
            usersQueries.selectOneByIdQuery,
            id,
            (err, userAfterUpdate) => {
              if (err) {
                return res.status(statusCode.INTERNAL_SERVER_ERROR).json({
                  message:
                    "Erreur lors de la récupération de l'utilisateur mise à jour",
                  status: status.ERROR,
                  statusCode: statusCode.INTERNAL_SERVER_ERROR,
                });
              }

              if (!userAfterUpdate || userAfterUpdate.length === 0)
                return res.status(statusCode.NOT_FOUND).json({
                  message: "Utilisateur non trouvé!",
                  status: status.ERROR,
                  statusCode: statusCode.NOT_FOUND,
                });

              const valuesUpdated = getDifferences(
                userBeforeUpdate,
                userAfterUpdate[0],
                id
              );
              if (!valuesUpdated || !Object.keys(valuesUpdated).length)
                return res.status(statusCode.OK).json({
                  message: "Aucune valeur modifiée!",
                  status: status.SUCCESS,
                  statusCode: statusCode.OK,
                });

              return res.status(statusCode.OK).json({
                message: "Details de l'utilisateur modifiés avec succès!",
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

const deleteOneUser = (req, res) => {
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

  connection.query(usersQueries.selectOneByIdQuery, id, (err, userDeleted) => {
    if (err) {
      return res.status(statusCode.INTERNAL_SERVER_ERROR).json({
        message:
          "Erreur lors de la récupération de l'utilisateurs à supprimer!",
        status: status.ERROR,
        statusCode: statusCode.INTERNAL_SERVER_ERROR,
      });
    }
    if (!userDeleted || userDeleted.length === 0)
      return res.status(statusCode.NOT_FOUND).json({
        message: "Utilisateur non trouvé!",
        status: status.ERROR,
        statusCode: statusCode.NOT_FOUND,
      });

    connection.query(usersQueries.deleteOneByIdQuery, id, (err) => {
      if (err) {
        return res.status(statusCode.INTERNAL_SERVER_ERROR).json({
          message: "Erreur lors de la suppression d'un utilisateur!",
          status: status.ERROR,
          statusCode: statusCode.INTERNAL_SERVER_ERROR,
        });
      }
      const user = {
        name: userDeleted[0].name,
        role: userDeleted[0].role,
      };
      return res.status(statusCode.OK).json({
        message: "Utilisateur supprimer avec succès!",
        status: status.SUCCESS,
        statusCode: statusCode.OK,
        data: user,
      });
    });
  });
};

const showUserBorrowedBooks = (req, res) => {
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

  connection.query(usersQueries.selectOneByIdQuery, id, (err, userResult) => {
    if (err) {
      console.log("Erreur lors de la récupération d'un utilisateurs", err);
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
      transactionQueries.selectAllOngoigByUserQuery2,
      id,
      (err, transactions) => {
        if (err) {
          console.log("Erreur lors de la récupération des transactions :", err);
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

const showUserTransactions = (req, res) => {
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

  connection.query(usersQueries.selectOneByIdQuery, id, (err, userResult) => {
    if (err) {
      console.log("Erreur lors de la récupération d'un utilisateurs", err);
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
      transactionQueries.selectAllByUserQuery,
      [id, id],
      (err, transactions) => {
        if (err) {
          console.log("Erreur lors de la récupération des transactions :", err);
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

const showUsersRoles = (req, res) => {
  const userData = req.currentUser;
  const err = isLite(userData);
  if (err) {
    return res.status(statusCode.UNAUTHORIZED).json(err);
  }
  const roles = ["admin", "premium", "lite"];

  res.status(statusCode.OK).json({
    message: "Liste de tous les rôles des utilisateurs",
    status: status.SUCCESS,
    statusCode: statusCode.OK,
    data: roles,
  });
  // connection.query(usersQueries.selectAllQuery, (err, users) => {
  //   if (err) {
  //     console.log("Erreur lors de la récupération des utilisateurs", err);
  //     return res.status(statusCode.INTERNAL_SERVER_ERROR).json({
  //       message: "Erreur lors de la récupération des utilisateurs",
  //       status: status.ERROR,
  //       statusCode: statusCode.INTERNAL_SERVER_ERROR,
  //     });
  //   }

  //   if (!users || users.length === 0)
  //     return res.status(statusCode.NOT_FOUND).json({
  //       message: "Aucun utilisateur trouvés",
  //       status: status.ERROR,
  //       statusCode: statusCode.NOT_FOUND,
  //     });

  //   return res.status(statusCode.OK).json({
  //     message: "Liste de tous les utilisateurs",
  //     status: status.SUCCESS,
  //     statusCode: statusCode.OK,
  //     data: `${typeof users.role}`,
  //   });
  // });
};

const changeUserPassword = (req, res) => {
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
  const { userId, currentPassword, newPassword } = req.body;

  connection.query(
    usersQueries.selectOneByIdQuery,
    id,
    (err, userBeforeUpdates) => {
      if (err) {
        return res.status(statusCode.INTERNAL_SERVER_ERROR).json({
          message:
            "Erreur lors de la récupération de l'utilisateur à mettre à jour",
          status: status.ERROR,
          statusCode: statusCode.INTERNAL_SERVER_ERROR,
        });
      }
      if (!userBeforeUpdates || userBeforeUpdates.length === 0)
        return res.status(statusCode.NOT_FOUND).json({
          message: "Utilisateur non trouvé!",
          status: status.ERROR,
          statusCode: statusCode.NOT_FOUND,
        });

      const userBeforeUpdate = userBeforeUpdates[0];
      if (userBeforeUpdate.password !== currentPassword) {
        return res.status(statusCode.UNAUTHORIZED).json({
          message: "Mot de passe actulle incorrect!",
          status: status.ERROR,
          statusCode: statusCode.UNAUTHORIZED,
        });
      }
      connection.query(
        usersQueries.updateOneByIdQuery,
        [{ password: newPassword }, id],
        (err) => {
          if (err) {
            console.log(err);
            return res.status(statusCode.INTERNAL_SERVER_ERROR).json({
              message: "Erreur lors de la mise à jour d'un utilisateur",
              status: status.ERROR,
              statusCode: statusCode.INTERNAL_SERVER_ERROR,
            });
          }

          connection.query(
            usersQueries.selectOneByIdQuery,
            id,
            (err, userAfterUpdate) => {
              if (err) {
                return res.status(statusCode.INTERNAL_SERVER_ERROR).json({
                  message:
                    "Erreur lors de la récupération de l'utilisateur mise à jour",
                  status: status.ERROR,
                  statusCode: statusCode.INTERNAL_SERVER_ERROR,
                });
              }
              if (!userAfterUpdate || userAfterUpdate.length === 0)
                return res.status(statusCode.NOT_FOUND).json({
                  message: "Utilisateur non trouvé!",
                  status: status.ERROR,
                  statusCode: statusCode.NOT_FOUND,
                });
              const valuesUpdated = getDifferences(
                userBeforeUpdate,
                userAfterUpdate[0],
                id
              );
              if (!valuesUpdated || !Object.keys(valuesUpdated).length)
                return res.status(statusCode.OK).json({
                  message: "Aucune valeur modifiée!",
                  status: status.SUCCESS,
                  statusCode: statusCode.OK,
                });

              return res.status(statusCode.OK).json({
                message: "Mot de passe modifiés avec succès!",
                status: status.SUCCESS,
                statusCode: statusCode.OK,
                data: {
                  id,
                  oldPassword: currentPassword,
                  newPassword: valuesUpdated.password,
                },
              });
            }
          );
        }
      );
    }
  );
};

module.exports = {
  showAllUser,
  showOneUser,
  updateUser,
  deleteOneUser,
  showUserTransactions,
  showUsersRoles,
  showUserBorrowedBooks,
  changeUserPassword,
};
