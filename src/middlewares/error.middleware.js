// src/middlewares/error.middleware.js

import { RESPONSE_CODE } from "../config/constants.js";
import { errorResponse } from "../utils/responseHandler.js";

export const errorHandler = (err, req, res, next) => {
  console.error(err);

  if (err?.name === "ValidationError") {
    const errors = Object.values(err.errors || {}).map((e) => e.message);
    return errorResponse(
      res,
      "Validation Error",
      RESPONSE_CODE.BAD_REQUEST,
      errors
    );
  }

  return errorResponse(
    res,
    err.message || "Internal Server Error",
    err.statusCode || RESPONSE_CODE.SERVER_ERROR
  );
};
