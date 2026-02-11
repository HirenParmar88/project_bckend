import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/user.model.js";
import { successResponse, errorResponse } from "../utils/responseHandler.js";
import { RESPONSE_CODE, ROLES } from "../config/constants.js";

export const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    const normalizedEmail = email.toLowerCase().trim();
    // Check if user already exists
    const existingUser = await User.findOne({ email: normalizedEmail });

    if (existingUser) {
      return errorResponse(
        res,
        "User already exists",
        RESPONSE_CODE.BAD_REQUEST
      );
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create user
    const user = await User.create({
      name,
      email: normalizedEmail,
      password: hashedPassword,
      role: ROLES.USER,
    });

    return successResponse(
      res,
      "User registered successfully",
      {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
      RESPONSE_CODE.CREATED
    );
  } catch (error) {
    next(error);
  }
};

// LOGIN
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const normalizedEmail = email.toLowerCase().trim();
    
    // Check if user exists
    const user = await User.findOne({ email: normalizedEmail }).select(
      "+password"
    );

    if (!user) {
      return errorResponse(
        res,
        "Invalid email or password",
        RESPONSE_CODE.UNAUTHORIZED
      );
    }

    // Compare password
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return errorResponse(
        res,
        "Invalid email or password",
        RESPONSE_CODE.UNAUTHORIZED
      );
    }

    // Generate JWT Token
    const token = jwt.sign(
      {
        id: user._id,
        role: user.role,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: process.env.JWT_EXPIRE || "1d",
      }
    );

    // Send Response
    return successResponse(
      res,
      "Login successful",
      {
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
      },
      RESPONSE_CODE.SUCCESS
    );
  } catch (error) {
    next(error);
  }
};
