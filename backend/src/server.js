require("dotenv").config();
const express    = require("express");
const cors       = require("cors");
const helmet     = require("helmet");
const morgan     = require("morgan");
const rateLimit  = require("express-rate-limit");
const path       = require("path");
const connectDB  = require("./config/database");
const { initBlockchain } = require("./config/blockchain");
const authRoutes        = require("./routes/auth.routes");
const certificateRoutes = require("./routes/certificate.routes");
const adminRoutes       = require("./routes/admin.routes");
const { errorHandler }  = require("./middleware/error.middleware");

const app  = express();
const PORT = process.env.PORT || 5000;

connectDB();
initBlockchain().then(ok => console.log(ok ? "✅ Blockchain connected" : "⚠️  No blockchain (run deploy first)"));

app.use(helmet());
app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 200 }));
app.use(cors({ origin: process.env.FRONTEND_URL || "http://localhost:3000", credentials: true }));
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(morgan("dev"));
app.use("/uploads", express.static(path.join(__dirname, "../uploads")));

app.use("/api/auth",         authRoutes);
app.use("/api/certificates", certificateRoutes);
app.use("/api/admin",        adminRoutes);
app.get("/api/health", (_, res) => res.json({ status: "OK", time: new Date().toISOString() }));
app.use(errorHandler);
app.use("*", (_, res) => res.status(404).json({ error: "Route not found" }));

app.listen(PORT, () => {
  console.log("--------------------------------------------------");
  console.log(`🚀 Server  : http://localhost:${PORT}`);
  console.log(`📡 API     : http://localhost:${PORT}/api`);
  console.log("--------------------------------------------------");
});

module.exports = app;
