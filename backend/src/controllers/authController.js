import crypto from "crypto";
import jwt from "jsonwebtoken";

const safeCompare = (a = "", b = "") => {
  const bufA = Buffer.from(String(a));
  const bufB = Buffer.from(String(b));
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
};

/**
 * POST /api/auth/login
 * Authenticates admin credentials from environment variables and issues a JWT.
 */
export const loginAdmin = (req, res, next) => {
  const { email, password } = req.body;
  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;
  const jwtSecret = process.env.JWT_SECRET;

  if (!adminEmail || !adminPassword || !jwtSecret) {
    res.status(500);
    return next(new Error("Admin authentication environment variables are not configured"));
  }

  const emailMatches = safeCompare(email.toLowerCase(), adminEmail.toLowerCase());
  const passwordMatches = safeCompare(password, adminPassword);

  if (!emailMatches || !passwordMatches) {
    res.status(401);
    return next(new Error("Invalid admin email or password"));
  }

  const token = jwt.sign(
    { email: adminEmail, role: "admin" },
    jwtSecret,
    { expiresIn: "24h" }
  );

  return res.status(200).json({
    success: true,
    token,
    admin: { email: adminEmail, role: "admin" },
  });
};
