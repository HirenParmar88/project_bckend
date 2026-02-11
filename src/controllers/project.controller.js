import mongoose from "mongoose";
import Project from "../models/project.model.js";
import Task from "../models/task.model.js";
import { successResponse, errorResponse } from "../utils/responseHandler.js";
import { getPagination } from "../utils/pagination.js";
import { ROLES, RESPONSE_CODE } from "../config/constants.js";

// CREATE PROJECT
// export const createProject = async (req, res) => {
//   try {
//     const project = await Project.create({
//       ...req.body,
//       createdBy: req.user.id,
//     });

//     return successResponse(
//       res,
//       "Project created successfully",
//       project,
//       RESPONSE_CODE.CREATED
//     );
//   } catch (error) {
//     return errorResponse(res, error.message, RESPONSE_CODE.SERVER_ERROR);
//   }
// };

export const createProject = async (req, res) => {
  try {
    const project = await Project.create({
      ...req.body,
      createdBy: req.user.id,
    });

    return successResponse(
      res,
      "Project created successfully",
      project,
      RESPONSE_CODE.CREATED
    );
  } catch (error) {
    if (error.code === 11000) {
      return errorResponse(
        res,
        "Project already exists",
        RESPONSE_CODE.BAD_REQUEST
      );
    }

    return errorResponse(res, error.message, RESPONSE_CODE.SERVER_ERROR);
  }
};


// GET ALL PROJECTS
export const getProjects = async (req, res) => {
  try {
    const { page, limit, skip } = getPagination(req.query);

    const filter =
      req.user.role === ROLES.ADMIN
        ? {}
        : { createdBy: req.user.id };

    const projects = await Project.find(filter)
      .populate("createdBy", "name email")
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });

    const total = await Project.countDocuments(filter);
    const totalPages = Math.ceil(total / limit) || 1;

    return successResponse(
      res,
      "Projects fetched successfully",
      { projects },
      RESPONSE_CODE.SUCCESS,
      { total, page, limit, totalPages }
    );
  } catch (error) {
    return errorResponse(res, error.message, RESPONSE_CODE.SERVER_ERROR);
  }
};

// GET SINGLE PROJECT
export const getProjectById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return errorResponse(res, "Invalid project ID", RESPONSE_CODE.BAD_REQUEST);
    }

    const project = await Project.findById(id).populate(
      "createdBy",
      "name email"
    );

    if (!project) {
      return errorResponse(res, "Project not found", RESPONSE_CODE.NOT_FOUND);
    }

    // Ownership check
    if (
      project.createdBy._id.toString() !== req.user.id &&
      req.user.role !== ROLES.ADMIN
    ) {
      return errorResponse(res, "Not authorized", RESPONSE_CODE.FORBIDDEN);
    }

    const tasks = await Task.find({ project: id });

    return successResponse(
      res,
      "Project fetched successfully",
      { project, tasks },
      RESPONSE_CODE.SUCCESS
    );
  } catch (error) {
    return errorResponse(res, error.message, RESPONSE_CODE.SERVER_ERROR);
  }
};

// UPDATE PROJECT
export const updateProject = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return errorResponse(res, "Invalid project ID", RESPONSE_CODE.BAD_REQUEST);
    }

    const project = await Project.findById(id);

    if (!project) {
      return errorResponse(res, "Project not found", RESPONSE_CODE.NOT_FOUND);
    }

    // Ownership check
    if (
      project.createdBy.toString() !== req.user.id &&
      req.user.role !== ROLES.ADMIN
    ) {
      return errorResponse(res, "Not authorized", RESPONSE_CODE.FORBIDDEN);
    }

    const updatedProject = await Project.findByIdAndUpdate(
      id,
      req.body,
      { new: true, runValidators: true }
    );

    return successResponse(
      res,
      "Project updated successfully",
      updatedProject,
      RESPONSE_CODE.SUCCESS
    );
  } catch (error) {
    return errorResponse(res, error.message, RESPONSE_CODE.SERVER_ERROR);
  }
};

// DELETE PROJECT (Admin or Owner)
export const deleteProject = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return errorResponse(res, "Invalid project ID", RESPONSE_CODE.BAD_REQUEST);
    }

    const project = await Project.findById(id);

    if (!project) {
      return errorResponse(res, "Project not found", RESPONSE_CODE.NOT_FOUND);
    }

    // Admin OR Owner can delete
    if (
      project.createdBy.toString() !== req.user.id &&
      req.user.role !== ROLES.ADMIN
    ) {
      return errorResponse(res, "Not authorized", RESPONSE_CODE.FORBIDDEN);
    }

    await Task.deleteMany({ project: id });
    await project.deleteOne();

    return successResponse(res, "Project deleted successfully");
  } catch (error) {
    return errorResponse(res, error.message, RESPONSE_CODE.SERVER_ERROR);
  }
};
