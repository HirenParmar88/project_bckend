import express from "express";
import {
  createProject,
  getProjects,
  getProjectById,
  updateProject,
  deleteProject,
} from "../controllers/project.controller.js";

import { authenticate } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validation.middleware.js";
import {
  createProjectSchema,
  updateProjectSchema,
} from "../validators/project.validation.js";

const router = express.Router();

router.use(authenticate);

router.post("/", validate(createProjectSchema), createProject);
router.get("/", getProjects);
router.get("/:id", getProjectById);
router.put("/:id", validate(updateProjectSchema), updateProject);
router.delete("/:id", deleteProject);

export default router;