import { useEffect, useState } from "react";
import {
  FALLBACK_EXPERIENCE,
  FALLBACK_PROJECTS,
  FALLBACK_SKILLS,
} from "../assets/fallbackData";
import api from "../utils/api";

/**
 * Loads portfolio projects, skills, and experience from the Express API,
 * seamlessly falling back to local JSON data if the API is unreachable.
 */
export function usePortfolioData() {
  const [projects, setProjects] = useState(FALLBACK_PROJECTS);
  const [skills, setSkills] = useState(FALLBACK_SKILLS);
  const [experience, setExperience] = useState(FALLBACK_EXPERIENCE);
  const [loading, setLoading] = useState(true);
  const [usingFallback, setUsingFallback] = useState(false);

  useEffect(() => {
    let active = true;

    const fetchAll = async () => {
      try {
        const [projRes, skillRes, expRes] = await Promise.all([
          api.get("/projects"),
          api.get("/skills"),
          api.get("/experience"),
        ]);

        if (!active) return;

        if (Array.isArray(projRes.data?.data) && projRes.data.data.length > 0) {
          setProjects(projRes.data.data);
        }
        if (Array.isArray(skillRes.data?.data) && skillRes.data.data.length > 0) {
          setSkills(skillRes.data.data);
        }
        if (Array.isArray(expRes.data?.data) && expRes.data.data.length > 0) {
          setExperience(expRes.data.data);
        }
        setUsingFallback(false);
      } catch {
        if (!active) return;
        setUsingFallback(true);
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchAll();
    return () => {
      active = false;
    };
  }, []);

  return { projects, skills, experience, loading, usingFallback };
}
