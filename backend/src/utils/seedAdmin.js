require("dotenv").config();
const mongoose = require("mongoose");
const User     = require("../models/user.model");

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI || "mongodb://localhost:27017/cert-blockchain");
  console.log("MongoDB connected");

  if (await User.findOne({ email: "admin@certchain.com" })) {
    console.log("✅ Seed already done. Admin exists.");
    process.exit(0);
  }

  await User.create({ name: "System Admin",   email: "admin@certchain.com",     password: "Admin@123",     role: "admin",     instituteName: "CertChain HQ" });
  await User.create({ name: "Demo Institute", email: "institute@certchain.com", password: "Institute@123", role: "institute", instituteName: "National Institute of Technology" });

  console.log("✅ Seed complete!");
  console.log("   admin@certchain.com      / Admin@123");
  console.log("   institute@certchain.com  / Institute@123");
  process.exit(0);
}

seed().catch(e => { console.error(e.message); process.exit(1); });
