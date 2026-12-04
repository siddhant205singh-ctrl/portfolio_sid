import express from "express";
import { body } from "express-validator";
import { submitContactMessage } from "../controllers/contactController.js";
import { contactRateLimiter } from "../middleware/rateLimiter.js";
import { handleValidationErrors } from "../middleware/validateMiddleware.js";

const router = express.Router();

router.post(
  "/",
  contactRateLimiter,
  [
    body("name")
      .trim()
      .notEmpty()
      .withMessage("Please provide your name")
      .isLength({ min: 2, max: 100 })
      .withMessage("Name must be between 2 and 100 characters")
      .escape(),
    body("email")
      .trim()
      .isEmail()
      .withMessage("Please provide a valid email address")
      .normalizeEmail(),
    body("message")
      .trim()
      .notEmpty()
      .withMessage("Please enter a message")
      .isLength({ min: 10, max: 2500 })
      .withMessage("Message must be between 10 and 2500 characters"),
  ],
  handleValidationErrors,
  submitContactMessage
);

export default router;
