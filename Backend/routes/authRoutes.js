import express from "express";
import { body } from "express-validator";
import {
  register,
  login,
  getprofile,
  updateprofile,
  changepassword,
} from "../controllers/authcontroller.js";

import { protect } from "../middleware/auth.js";
import validate from "../middleware/validate.js";

const router = express.Router();

const registerValidation = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Name is required")
    .isLength({ min: 3 })
    .withMessage("Name must be at least 3 characters"),
  body("email")
    .trim()
    .notEmpty()
    .withMessage("Email is required")
    .isEmail()
    .withMessage("Invalid email format"),
  body("password")
    .notEmpty()
    .withMessage("Password is required")
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters"),
  validate,
];

const loginValidation = [
  body("email")
    .notEmpty()
    .withMessage("Email is required")
    .isEmail()
    .withMessage("Invalid email format"),
  body("password")
    .notEmpty()
    .withMessage("Password is required"),
  validate,
];

const updateProfileValidation = [
  body("name")
    .optional()
    .isLength({ min: 3 })
    .withMessage("Name must be at least 3 characters"),
  body("email")
    .optional()
    .isEmail()
    .withMessage("Invalid email format"),
  validate,
];

const changePasswordValidation = [
  body("currentPassword")
    .notEmpty()
    .withMessage("Current password is required"),
  body("newPassword")
    .notEmpty()
    .withMessage("New password is required")
    .isLength({ min: 6 })
    .withMessage("New password must be at least 6 characters"),
  validate,
];

// Public routes
router.post("/register", registerValidation, register);
router.post("/login",    loginValidation,    login);

// Protected routes
router.get("/profile",          protect, getprofile);
router.put("/profile",          protect, updateProfileValidation, updateprofile);
router.put("/change-password",  protect, changePasswordValidation, changepassword); // ✅ POST → PUT

export default router;