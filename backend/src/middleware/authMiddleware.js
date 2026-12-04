import jwt from "jsonwebtoken";

/**
 * Verifies the Authorization Bearer JWT token for admin-only routes.
 */
export const protectAdmin = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    res.status(401);
    return next(new Error("Unauthorized: missing bearer token"));
  }

  const token = authHeader.split(" ")[1];
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    res.status(500);
    return next(new Error("Server JWT configuration is missing"));
  }

  try {
    const decoded = jwt.verify(token, secret);
    if (decoded.role !== "admin") {
      res.status(403);
      return next(new Error("Forbidden: admin privileges required"));
    }
    req.admin = decoded;
    return next();
  } catch {
    res.status(401);
    return next(new Error("Unauthorized: invalid or expired token"));
  }
};
