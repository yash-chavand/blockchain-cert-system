const jwt  = require("jsonwebtoken");
const User = require("../models/user.model");

const authenticate = async (req, res, next) => {
  try {
    const header = req.headers.authorization;
    if (!header?.startsWith("Bearer ")) return res.status(401).json({ error: "No token provided" });
    const decoded = jwt.verify(header.split(" ")[1], process.env.JWT_SECRET);
    const user    = await User.findById(decoded.id).select("-password");
    if (!user || !user.isActive) return res.status(401).json({ error: "User not found or inactive" });
    req.user = user;
    next();
  } catch (e) {
    return res.status(401).json({ error: e.name === "TokenExpiredError" ? "Token expired" : "Invalid token" });
  }
};

const authorize = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) return res.status(403).json({ error: `Required role: ${roles.join(" or ")}` });
  next();
};

module.exports = { authenticate, authorize };
