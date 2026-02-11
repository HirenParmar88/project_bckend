// src/validators/task.validation.js

import Joi from "joi";
import { TASK_STATUS } from "../config/constants.js";

export const createTaskSchema = Joi.object({
  title: Joi.string().min(3).max(100).required(),
  description: Joi.string().max(500).allow(""),
  project: Joi.string().required(),
  assignedTo: Joi.string().optional(),
});

export const updateTaskSchema = Joi.object({
  title: Joi.string().min(3).max(100),
  description: Joi.string().max(500).allow(""),
  status: Joi.string().valid(...Object.values(TASK_STATUS)),
  assignedTo: Joi.string().optional(),
});

export const updateStatusSchema = Joi.object({
  status: Joi.string()
    .valid(...Object.values(TASK_STATUS))
    .required(),
});
