import Project from "../models/Project.js";

/**
 * GET /api/projects
 * Lists all projects ordered by display priority, with optional ?category= filter.
 */
export const getProjects = async (req, res, next) => {
  try {
    const { category } = req.query;
    const filter = {};

    if (category && category !== "All") {
      filter.category = category;
    }

    const projects = await Project.find(filter).sort({ order: 1, createdAt: -1 });
    return res.status(200).json({
      success: true,
      count: projects.length,
      data: projects,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * POST /api/projects (Admin only)
 */
export const createProject = async (req, res, next) => {
  try {
    const { title, slug } = req.body;
    const computedSlug =
      slug ||
      title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");

    const project = await Project.create({
      ...req.body,
      slug: computedSlug,
    });

    return res.status(201).json({
      success: true,
      data: project,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * PUT /api/projects/:id (Admin only)
 */
export const updateProject = async (req, res, next) => {
  try {
    const project = await Project.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!project) {
      res.status(404);
      return next(new Error("Project not found"));
    }

    return res.status(200).json({
      success: true,
      data: project,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * DELETE /api/projects/:id (Admin only)
 */
export const deleteProject = async (req, res, next) => {
  try {
    const project = await Project.findByIdAndDelete(req.params.id);

    if (!project) {
      res.status(404);
      return next(new Error("Project not found"));
    }

    return res.status(200).json({
      success: true,
      message: "Project deleted successfully",
    });
  } catch (error) {
    return next(error);
  }
};
