import { Router } from "express";
import Attendance from "../models/Attendance.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

export default function attendanceRoutes(io) {
  const router = Router();
  router.use(requireAuth);

  // GET /api/attendance?date=YYYY-MM-DD (defaults to today)
  router.get("/", requireRole("admin", "faculty"), async (req, res) => {
    const date = req.query.date || new Date().toISOString().slice(0, 10);
    const items = await Attendance.find({ date }).sort({ batch: 1 });
    res.json(items);
  });

  router.post("/", requireRole("admin", "faculty"), async (req, res) => {
    try {
      const item = await Attendance.create(req.body);
      io.emit("attendance:changed", { type: "created", item });
      res.status(201).json(item);
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  });

  router.put("/:id", requireRole("admin", "faculty"), async (req, res) => {
    try {
      const item = await Attendance.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
      if (!item) return res.status(404).json({ error: "Not found" });
      io.emit("attendance:changed", { type: "updated", item });
      res.json(item);
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  });

  return router;
}