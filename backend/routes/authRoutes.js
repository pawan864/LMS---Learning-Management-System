import { Router } from "express";
import crypto from "crypto";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

const router = Router();

// In-memory store for pending 5-digit login OTPs: userId -> { otp, expiresAt, attempts }
const pendingLoginOtps = new Map();
const OTP_TTL_MS = 5 * 60 * 1000;
const MAX_OTP_ATTEMPTS = 5;

function findUserByIdentifier(identifier) {
  const trimmed = identifier.trim();
  const query = trimmed.includes("@")
    ? { email: trimmed.toLowerCase() }
    : { displayId: trimmed.replace(/^(STU|FAC|ADM)/i, "") }; // allow "STU48213" or plain "48213"
  return User.findOne(query);
}

function maskEmail(email) {
  const [local = "", domain = ""] = String(email).split("@");
  if (!domain) return email;
  const visible = local.slice(0, 2);
  return `${visible}${"*".repeat(Math.max(2, local.length - 2))}@${domain}`;
}

// Generates a unique random 5-digit ID (10000–99999) and checks it against
// the DB, retrying a handful of times on the (very unlikely) collision.
async function generateUniqueDisplayId() {
  for (let attempt = 0; attempt < 10; attempt++) {
    const candidate = String(Math.floor(10000 + Math.random() * 90000));
    const exists = await User.findOne({ displayId: candidate });
    if (!exists) return candidate;
  }
  throw new Error("Could not generate a unique ID, please try again");
}

router.post("/register", async (req, res) => {
  try {
    const { name, email, password, role, contact, batch } = req.body;
    if (!name || !email || !password || !role) {
      return res.status(400).json({ error: "Missing required fields" });
    }
    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) return res.status(409).json({ error: "Email already registered" });

    const passwordHash = await bcrypt.hash(password, 10);
    const displayId = await generateUniqueDisplayId();
    const user = await User.create({ name, email, passwordHash, role, displayId, contact, batch });

    res.status(201).json({
      id: user._id,
      displayId: user.displayId,
      name: user.name,
      email: user.email,
      role: user.role,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post("/login-send-otp", async (req, res) => {
  try {
    const { identifier, password, role } = req.body;
    if (!identifier || !password) {
      return res.status(400).json({ error: "Email/Portal ID and password are required" });
    }

    const user = await findUserByIdentifier(identifier);
    if (!user) return res.status(401).json({ error: "Invalid credentials" });

    const match = await bcrypt.compare(password, user.passwordHash);
    if (!match) return res.status(401).json({ error: "Invalid credentials" });

    if (role && user.role !== role) {
      return res.status(403).json({ error: `This account is registered as ${user.role}, not ${role}.` });
    }

    const otp = String(crypto.randomInt(10000, 100000));
    pendingLoginOtps.set(user._id.toString(), {
      otp,
      expiresAt: Date.now() + OTP_TTL_MS,
      attempts: 0,
    });

    console.log(`[auth] Login OTP for ${user.email} (${user.role}): ${otp}`);

    res.json({
      ok: true,
      maskedEmail: maskEmail(user.email),
      demoOtp: otp,
      message: `5-digit OTP sent to ${maskEmail(user.email)}`,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post("/login-verify-otp", async (req, res) => {
  try {
    const { identifier, otp, role } = req.body;
    if (!identifier || !otp) {
      return res.status(400).json({ error: "Identifier and 5-digit OTP are required" });
    }

    const user = await findUserByIdentifier(identifier);
    if (!user) return res.status(401).json({ error: "Invalid credentials" });

    if (role && user.role !== role) {
      return res.status(403).json({ error: `This account is registered as ${user.role}, not ${role}.` });
    }

    const key = user._id.toString();
    const record = pendingLoginOtps.get(key);
    if (!record) {
      return res.status(401).json({ error: "No active OTP found. Please request a new OTP." });
    }

    if (Date.now() > record.expiresAt) {
      pendingLoginOtps.delete(key);
      return res.status(401).json({ error: "OTP has expired. Please request a new OTP." });
    }

    record.attempts += 1;
    if (record.attempts > MAX_OTP_ATTEMPTS) {
      pendingLoginOtps.delete(key);
      return res.status(429).json({ error: "Too many incorrect OTP attempts. Please request a new OTP." });
    }

    if (String(otp).trim() !== record.otp) {
      return res.status(401).json({ error: "Invalid OTP. Please check and try again." });
    }

    pendingLoginOtps.delete(key);

    const token = jwt.sign(
      { id: user._id, role: user.role, email: user.email, name: user.name },
      process.env.JWT_SECRET,
      { expiresIn: "8h" }
    );

    res.json({
      token,
      user: {
        id: user._id,
        displayId: user.displayId,
        name: user.name,
        email: user.email,
        role: user.role,
        blockType: user.blockType,
        blockReason: user.blockReason,
        blockUntil: user.blockUntil,
      },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { identifier, password, role } = req.body;
    if (!identifier || !password) {
      return res.status(400).json({ error: "Email/Student ID and password are required" });
    }

    const user = await findUserByIdentifier(identifier);
    if (!user) return res.status(401).json({ error: "Invalid credentials" });

    if (role && user.role !== role) {
      return res.status(403).json({ error: `This account is registered as ${user.role}, not ${role}.` });
    }

    const match = await bcrypt.compare(password, user.passwordHash);
    if (!match) return res.status(401).json({ error: "Invalid credentials" });

    const token = jwt.sign(
      { id: user._id, role: user.role, email: user.email, name: user.name },
      process.env.JWT_SECRET,
      { expiresIn: "8h" }
    );

    res.json({
      token,
      user: {
        id: user._id,
        displayId: user.displayId,
        name: user.name,
        email: user.email,
        role: user.role,
        blockType: user.blockType,
        blockReason: user.blockReason,
        blockUntil: user.blockUntil
      },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get("/me", async (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ error: "No token provided" });
  const token = authHeader.split(" ")[1];
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(payload.id);
    if (!user) return res.status(404).json({ error: "User not found" });
    res.json({
      id: user._id,
      displayId: user.displayId,
      name: user.name,
      email: user.email,
      role: user.role,
      blockType: user.blockType,
      blockReason: user.blockReason,
      blockUntil: user.blockUntil
    });
  } catch (err) {
    res.status(401).json({ error: "Invalid token" });
  }
});

router.post("/change-password", async (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ error: "No token provided" });
  const token = authHeader.split(" ")[1];
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword || String(newPassword).length < 8) {
      return res.status(400).json({ error: "Current password and a new password (min 8 chars) are required" });
    }
    const user = await User.findById(payload.id);
    if (!user) return res.status(404).json({ error: "User not found" });
    const ok = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!ok) return res.status(401).json({ error: "Current password is incorrect" });
    user.passwordHash = await bcrypt.hash(newPassword, 10);
    await user.save();
    res.json({ ok: true, message: "Password updated successfully" });
  } catch (err) {
    res.status(401).json({ error: "Invalid token" });
  }
});

export default router;