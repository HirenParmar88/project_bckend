// src/middlewares/role.middleware.js

import { errorResponse } from "../utils/responseHandler.js";
import { RESPONSE_CODE } from "../config/constants.js";

export const authorizeRole = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role))
      return errorResponse(res, "Access denied", RESPONSE_CODE.FORBIDDEN);

    next();
  };
};
