import express from "express";
import { body } from "express-validator";
import {
  createProject,
  deleteProject,
  getProjects,
  updateProject,
} from "../controllers/projectController.js";
import { protectAdmin } from "../middleware/authMiddleware.js";
import { handleValidationErrors } from "../middleware/validateMiddleware.js";

const router = express.Router();

const projectValidation = [
  body("title").trim().notEmpty().withMessage("Title is required").isLength({ max: 120 }),
  body("description")
    .trim()
    .notEmpty()
    .withMessage("Description is required")
    .isLength({ max: 1000 }),
  body("category")
    .optional()
    .isIn(["Full-Stack", "AI / ML", "Real-Time", "Web Apps"])
    .withMessage("Invalid project category"),
  body("githubUrl").trim().isURL().withMessage("Valid GitHub URL is required"),
  body("liveUrl")
    .optional({ values: "falsy" })
    .trim()
    .isURL()
    .withMessage("Live URL must be a valid URL"),
  body("techStack").optional().isArray().withMessage("techStack must be an array"),
];

router.get("/", getProjects);
router.post("/", protectAdmin, projectValidation, handleValidationErrors, createProject);
router.put("/:id", protectAdmin, handleValidationErrors, updateProject);
router.delete("/:id", protectAdmin, deleteProject);

export default router;
