const jwt = require("jsonwebtoken");
const JWT_SECRET = process.env.JWT_SECRET || "dev-jwt-secret-change-me";

// Verifies the "Authorization: Bearer <token>" header, decodes it, and
// attaches { id, email, role } to req.user for every downstream
// controller (they all read req.user.id / req.user.role).
function verifyToken(req, res, next) {
  const authHeader = req.headers.authorization || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : null;

  if (!token) {
    return res.status(401).json({ success: false, message: "No token provided" });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded; // { id, email, role, iat, exp }
    return next();
  } catch (error) {
    return res.status(401).json({ success: false, message: "Invalid or expired token" });
  }
}

// Restricts a route to one or more roles, e.g. requireRole("admin") or
// requireRole(["owner", "admin"]). Must run after verifyToken.
function requireRole(role) {
  const allowedRoles = Array.isArray(role) ? role : [role];

  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ success: false, message: "You don't have access to this resource" });
    }
    return next();
  };
}

module.exports = { verifyToken, requireRole };
