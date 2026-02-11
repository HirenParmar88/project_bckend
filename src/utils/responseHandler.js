// src/utils/responseHandler.js

import { RESPONSE_CODE } from "../config/constants.js";

export const successResponse = (
  res,
  message,
  data = null,
  code = RESPONSE_CODE.SUCCESS,
  meta = null
) => {
  return res.status(code).json({
    success: true,
    message,
    data,
    meta,
  });
};

export const errorResponse = (
  res,
  message,
  code = RESPONSE_CODE.BAD_REQUEST,
  errors = null
) => {
  return res.status(code).json({
    success: false,
    message,
    errors,
  });
};
