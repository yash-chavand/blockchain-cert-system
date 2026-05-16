const errorHandler = (err, req, res, next) => {
  console.error("Error:", err.message);
  if (err.name === "ValidationError") return res.status(400).json({ error: "Validation failed", details: Object.values(err.errors).map(e => e.message) });
  if (err.code === 11000) return res.status(400).json({ error: `${Object.keys(err.keyValue)[0]} already exists` });
  if (err.name === "JsonWebTokenError") return res.status(401).json({ error: "Invalid token" });
  res.status(err.statusCode || 500).json({ error: err.message || "Internal server error" });
};

module.exports = { errorHandler };
