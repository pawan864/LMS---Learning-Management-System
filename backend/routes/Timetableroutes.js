import { Router } from "express";
import ClassSlot from "../models/ClassSlot.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

export default function timetableRoutes(io) {
  const router = Router();
  router.use(requireAuth);
  router.get("/", requireRole("admin", "faculty", "student"), async (req, res) => {
    res.json(await ClassSlot.find().sort({ day: 1, time: 1 }));
  });
  router.post("/", requireRole("admin"), async (req, res) => {
    try {
      const item = await ClassSlot.create(req.body);
      io.emit("timetable:changed", { type: "created", item });
      res.status(201).json(item);
    } catch (err) { res.status(400).json({ error: err.message }); }
  });
  router.delete("/:id", requireRole("admin"), async (req, res) => {
    const item = await ClassSlot.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ error: "Not found" });
    io.emit("timetable:changed", { type: "deleted", id: req.params.id });
    res.json({ success: true });
  });
  return router;
}