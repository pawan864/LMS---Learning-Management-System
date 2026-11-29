import dns from "dns";
dns.setServers(["8.8.8.8", "8.8.4.4"]);
dns.setDefaultResultOrder("ipv4first");

import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import User from "./models/User.js";

const ADMIN = {
  name: "Admin",
  email: "admin@gcw.in",
  password: "admin@2004",
  role: "admin",
};

async function generateUniqueDisplayId() {
  for (let attempt = 0; attempt < 10; attempt++) {
    const candidate = String(Math.floor(10000 + Math.random() * 90000));
    const exists = await User.findOne({ displayId: candidate });
    if (!exists) return candidate;
  }
  throw new Error("Could not generate a unique ID, please try again");
}

async function run() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log("[seed] connected to MongoDB");

  const existing = await User.findOne({ email: ADMIN.email.toLowerCase() });
  if (existing) {
    console.log(`[seed] Admin already exists (displayId: ${existing.displayId}). No changes made.`);
    await mongoose.disconnect();
    return;
  }

  const passwordHash = await bcrypt.hash(ADMIN.password, 10);
  const displayId = await generateUniqueDisplayId();

  const user = await User.create({
    name: ADMIN.name,
    email: ADMIN.email,
    passwordHash,
    role: ADMIN.role,
    displayId,
  });

  console.log("[seed] Admin account created:");
  console.log(`  Name:      ${user.name}`);
  console.log(`  Email:     ${user.email}`);
  console.log(`  Role:      ${user.role}`);
  console.log(`  Login ID:  ADM${user.displayId}`);
  console.log(`  Password:  ${ADMIN.password}  (as provided — not stored in plaintext)`);

  await mongoose.disconnect();
}

run().catch((err) => {
  console.error("[seed] Failed:", err.message);
  process.exit(1);
});