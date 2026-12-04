import express from "express";
import { body } from "express-validator";
import { loginAdmin } from "../controllers/authController.js";
import { authRateLimiter } from "../middleware/rateLimiter.js";
import { handleValidationErrors } from "../middleware/validateMiddleware.js";

const router = express.Router();

router.post(
  "/login",
  authRateLimiter,
  [
    body("email").trim().isEmail().withMessage("Valid email is required").normalizeEmail(),
    body("password").notEmpty().withMessage("Password is required"),
  ],
  handleValidationErrors,
  loginAdmin
);

export default router;
