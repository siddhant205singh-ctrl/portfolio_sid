import Skill from "../models/Skill.js";

/**
 * GET /api/skills
 * Returns categorized skill groups sorted by display order.
 */
export const getSkills = async (req, res, next) => {
  try {
    const skills = await Skill.find().sort({ order: 1 });
    return res.status(200).json({
      success: true,
      count: skills.length,
      data: skills,
    });
  } catch (error) {
    return next(error);
  }
};
