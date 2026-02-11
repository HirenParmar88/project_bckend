import Joi from "joi";
import { PASSWORD_POLICY } from "../config/constants.js";

// Register Validation
export const registerSchema = Joi.object({
  name: Joi.string().trim().min(2).max(50).required(),
  email: Joi.string().email().required(),
  password: Joi.string()
    .min(PASSWORD_POLICY.MIN_LENGTH)
    .max(PASSWORD_POLICY.MAX_LENGTH)
    .pattern(
      new RegExp(
        `^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#$%^&*])`
      )
    )
    .required()
    .messages({
      "string.pattern.base":
        "Password must contain uppercase, lowercase, digit and special character",
    }),
});

// Login Validation
export const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
});
