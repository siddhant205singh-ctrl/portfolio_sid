import Experience from "../models/Experience.js";

/**
 * GET /api/experience
 * Returns education, experience, and achievement timeline entries.
 */
export const getExperience = async (req, res, next) => {
  try {
    const items = await Experience.find().sort({ order: 1 });
    return res.status(200).json({
      success: true,
      count: items.length,
      data: items,
    });
  } catch (error) {
    return next(error);
  }
};
