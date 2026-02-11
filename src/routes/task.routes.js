// src/routes/task.routes.js

import express from "express";
import {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask,
  changeTaskStatus,
} from "../controllers/task.controller.js";

import { authenticate } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validation.middleware.js";
import {
  createTaskSchema,
  updateTaskSchema,
  updateStatusSchema,
} from "../validators/task.validation.js";

const router = express.Router();

router.use(authenticate);

router.post("/", validate(createTaskSchema), createTask);
router.get("/", getTasks);
router.get("/:id", getTaskById);
router.put("/:id", validate(updateTaskSchema), updateTask);
router.patch("/:id/status", validate(updateStatusSchema), changeTaskStatus);
router.delete("/:id", deleteTask);

export default router;
