// src/controllers/task.controller.js

import mongoose from "mongoose";
import Task from "../models/task.model.js";
import Project from "../models/project.model.js";
import { successResponse, errorResponse } from "../utils/responseHandler.js";
import { RESPONSE_CODE, TASK_STATUS, ROLES } from "../config/constants.js";
import { getPagination } from "../utils/pagination.js";

const canAccessProject = (user, project) => {
  if (!project) return false;
  return (
    user.role === ROLES.ADMIN || project.createdBy.toString() === user.id
  );
};


// CREATE TASK
export const createTask = async (req, res) => {
  try {
    const { title, description, project, assignedTo } = req.body;

    if (!mongoose.Types.ObjectId.isValid(project)) {
      return errorResponse(
        res,
        "Invalid project ID",
        RESPONSE_CODE.BAD_REQUEST
      );
    }

    if (assignedTo && !mongoose.Types.ObjectId.isValid(assignedTo)) {
      return errorResponse(
        res,
        "Invalid assigned user ID",
        RESPONSE_CODE.BAD_REQUEST
      );
    }

    const existingProject = await Project.findById(project);
    if (!existingProject)
      return errorResponse(res, "Project not found", RESPONSE_CODE.NOT_FOUND);

    if (!canAccessProject(req.user, existingProject)) {
      return errorResponse(res, "Not authorized", RESPONSE_CODE.FORBIDDEN);
    }

    const task = await Task.create({
      title,
      description,
      project,
      assignedTo,
      createdBy: req.user.id,
    });

    return successResponse(
      res,
      "Task created successfully",
      task,
      RESPONSE_CODE.CREATED
    );
  } catch (error) {
    return errorResponse(res, error.message, RESPONSE_CODE.SERVER_ERROR);
  }
};


// GET ALL TASKS (Pagination + Filtering)
export const getTasks = async (req, res) => {
  try {
    const { page, limit, skip } = getPagination(req.query);
    const { status, project } = req.query;

    let filter = {};

    if (status) {
      if (!Object.values(TASK_STATUS).includes(status)) {
        return errorResponse(
          res,
          "Invalid status",
          RESPONSE_CODE.BAD_REQUEST
        );
      }
      filter.status = status;
    }
    if (project) {
      if (!mongoose.Types.ObjectId.isValid(project)) {
        return errorResponse(
          res,
          "Invalid project ID",
          RESPONSE_CODE.BAD_REQUEST
        );
      }
      filter.project = project;
    }

    if (req.user.role !== ROLES.ADMIN) {
      if (project) {
        const existingProject = await Project.findById(project);
        if (!canAccessProject(req.user, existingProject)) {
          return errorResponse(res, "Not authorized", RESPONSE_CODE.FORBIDDEN);
        }
      } else {
        const userProjects = await Project.find(
          { createdBy: req.user.id },
          "_id"
        );
        const projectIds = userProjects.map((p) => p._id);
        filter.project = { $in: projectIds };
      }
    }

    const tasks = await Task.find(filter)
      .populate("project", "name")
      .populate("assignedTo", "name email")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Task.countDocuments(filter);
    const totalPages = Math.ceil(total / limit) || 1;

    return successResponse(
      res,
      "Task list fetched",
      { tasks },
      RESPONSE_CODE.SUCCESS,
      { total, page, limit, totalPages }
    );
  } catch (error) {
    return errorResponse(res, error.message, RESPONSE_CODE.SERVER_ERROR);
  }
};


// GET SINGLE TASK
export const getTaskById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return errorResponse(res, "Invalid task ID", RESPONSE_CODE.BAD_REQUEST);
    }

    const task = await Task.findById(id)
      .populate("project", "name createdBy")
      .populate("assignedTo", "name email");

    if (!task)
      return errorResponse(res, "Task not found", RESPONSE_CODE.NOT_FOUND);

    if (!canAccessProject(req.user, task.project)) {
      return errorResponse(res, "Not authorized", RESPONSE_CODE.FORBIDDEN);
    }

    return successResponse(res, "Task fetched", task);
  } catch (error) {
    return errorResponse(res, error.message, RESPONSE_CODE.SERVER_ERROR);
  }
};


// UPDATE TASK
export const updateTask = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return errorResponse(res, "Invalid task ID", RESPONSE_CODE.BAD_REQUEST);
    }

    const task = await Task.findById(id).populate("project", "createdBy");
    if (!task)
      return errorResponse(res, "Task not found", RESPONSE_CODE.NOT_FOUND);

    if (!canAccessProject(req.user, task.project)) {
      return errorResponse(res, "Not authorized", RESPONSE_CODE.FORBIDDEN);
    }

    if (
      req.body.assignedTo &&
      !mongoose.Types.ObjectId.isValid(req.body.assignedTo)
    ) {
      return errorResponse(
        res,
        "Invalid assigned user ID",
        RESPONSE_CODE.BAD_REQUEST
      );
    }

    const allowedUpdates = ["title", "description", "status", "assignedTo"];
    allowedUpdates.forEach((key) => {
      if (req.body[key] !== undefined) task[key] = req.body[key];
    });

    await task.save();

    return successResponse(res, "Task updated successfully", task);
  } catch (error) {
    return errorResponse(res, error.message, RESPONSE_CODE.SERVER_ERROR);
  }
};


// CHANGE STATUS (Workflow Safe)
export const changeTaskStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (!Object.values(TASK_STATUS).includes(status))
      return errorResponse(res, "Invalid status", RESPONSE_CODE.BAD_REQUEST);

    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return errorResponse(res, "Invalid task ID", RESPONSE_CODE.BAD_REQUEST);
    }

    const task = await Task.findById(id).populate("project", "createdBy");
    if (!task)
      return errorResponse(res, "Task not found", RESPONSE_CODE.NOT_FOUND);

    if (!canAccessProject(req.user, task.project)) {
      return errorResponse(res, "Not authorized", RESPONSE_CODE.FORBIDDEN);
    }

    task.status = status;
    await task.save();

    return successResponse(res, "Task status updated", task);
  } catch (error) {
    return errorResponse(res, error.message, RESPONSE_CODE.SERVER_ERROR);
  }
};


// DELETE TASK (Admin Only)
export const deleteTask = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return errorResponse(res, "Invalid task ID", RESPONSE_CODE.BAD_REQUEST);
    }

    const task = await Task.findById(id).populate("project", "createdBy");
    if (!task)
      return errorResponse(res, "Task not found", RESPONSE_CODE.NOT_FOUND);

    if (!canAccessProject(req.user, task.project)) {
      return errorResponse(res, "Not authorized", RESPONSE_CODE.FORBIDDEN);
    }

    await task.deleteOne();

    return successResponse(res, "Task deleted successfully");
  } catch (error) {
    return errorResponse(res, error.message, RESPONSE_CODE.SERVER_ERROR);
  }
};
