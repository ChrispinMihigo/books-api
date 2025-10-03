const getDifferences = (obj1, obj2, id) => {
  return Object.keys(obj1).reduce((diff, key) => {
    if (obj1[key] === obj2[key]) return diff;
    return {
      id,
      ...diff,
      [key]: obj2[key],
    };
  }, {});
};

const status = {
  SUCCESS: "success",
  ERROR: "error",
};

const messages = {
  OK_MESSAGE: "OK: Operation successful",
  CREATED_MESSAGE: "Resource created successfully",
  NO_CONTENT_MESSAGE: "No content to return",
  BAD_REQUEST_MESSAGE: "Bad request",
  UNAUTHORIZED_MESSAGE: "Unauthorized access",
  NOT_FOUND_MESSAGE: "Resource not found",
  INTERNAL_SERVER_ERROR_MESSAGE: "Internal server error",
};

const statusCode = {
  OK: 200,
  CREATED: 201,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  NOT_FOUND: 404,
  INTERNAL_SERVER_ERROR: 500,
};

module.exports = {
  status,
  messages,
  statusCode,
  getDifferences,
};
