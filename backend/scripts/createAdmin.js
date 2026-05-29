/**
 * Run once to create the admin account:
 *   cd backend
 *   node scripts/createAdmin.js
 */
require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("../models/User");

const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/masterThesisDB";

async function main() {
  await mongoose.connect(MONGO_URI);
  console.log("Connected to MongoDB");

  const existing = await User.findOne({ role: "admin" });
  if (existing) { console.log("Admin already exists:", existing.email); process.exit(0); }

  const hash = await bcrypt.hash("admin123", 10);
  await User.create({ fname: "Admin", lname: "SA", email: "admin@test.com", password: hash, role: "admin", isApproved: true });

  console.log("✅ Admin created successfully");
  console.log("   Email:    admin@test.com");
  console.log("   Password: admin123");
  process.exit(0);
}

main().catch(err => { console.error(err); process.exit(1); });
