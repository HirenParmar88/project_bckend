// src/middlewares/auth.middleware.js

import jwt from "jsonwebtoken";
import { errorResponse } from "../utils/responseHandler.js";
import { RESPONSE_CODE } from "../config/constants.js";

export const authenticate = (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];

  if (!token)
    return errorResponse(res, "Token missing", RESPONSE_CODE.UNAUTHORIZED);

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    console.log('Error in auth middleware: ',err)
    return errorResponse(res, "Invalid token", RESPONSE_CODE.UNAUTHORIZED);
  }
};
