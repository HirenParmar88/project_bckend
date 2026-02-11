// src/utils/passwordValidator.js

import { PASSWORD_POLICY } from "../config/constants.js";

export const validatePassword = (password) => {
  const errors = [];

  if (password.length < PASSWORD_POLICY.MIN_LENGTH)
    errors.push("Password too short");

  if (password.length > PASSWORD_POLICY.MAX_LENGTH)
    errors.push("Password too long");

  if (!/[A-Z]/.test(password))
    errors.push("At least one uppercase required");

  if (!/[a-z]/.test(password))
    errors.push("At least one lowercase required");

  if (!/[0-9]/.test(password))
    errors.push("At least one digit required");

  if (!/[!@#$%^&*]/.test(password))
    errors.push("At least one special character required");

  return errors;
};
