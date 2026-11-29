import { Router } from "express";
import Announcement from "../models/Announcement.js";
import AuditLog from "../models/AuditLog.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

export default function announcementRoutes(io) {
  const router = Router();
  router.use(requireAuth);

  router.get("/", requireRole("admin", "faculty", "student"), async (req, res) => {
    // If student, maybe filter by their batch? For now, fetch all.
    const items = await Announcement.find().sort({ createdAt: -1 });
    res.json(items);
  });

  router.post("/", requireRole("admin", "faculty"), async (req, res) => {
    try {
      const item = await Announcement.create({ ...req.body, createdBy: req.user.name });
      // Only log to AuditLog if admin
      if (req.user.role === "admin") {
        await AuditLog.create({ admin: req.user.name, action: "Sent announcement", target: item.title, module: "Announcements" });
      }
      io.emit("announcements:changed", { type: "created", item });
      res.status(201).json(item);
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  });

  return router;
}