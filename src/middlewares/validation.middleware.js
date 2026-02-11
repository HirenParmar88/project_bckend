import { errorResponse } from "../utils/responseHandler.js";
import { RESPONSE_CODE } from "../config/constants.js";

export const validate = (schema) => (req, res, next) => {
  const { error } = schema.validate(req.body, {
    abortEarly: false,
  });

  if (error) {
    const errors = error.details.map((err) => err.message);
    return errorResponse(
      res,
      "Validation Error",
      RESPONSE_CODE.BAD_REQUEST,
      errors
    );
  }

  next();
};
