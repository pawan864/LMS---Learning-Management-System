import { Router } from "express";
import Assessment from "../models/Assessment.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

export default function assessmentRoutes(io) {
  const router = Router();
  router.use(requireAuth);

  router.get("/", requireRole("admin", "faculty"), async (req, res) => {
    const items = await Assessment.find().sort({ createdAt: -1 });
    res.json(items);
  });

  router.post("/", requireRole("admin", "faculty"), async (req, res) => {
    try {
      const item = await Assessment.create(req.body);
      io.emit("assessments:changed", { type: "created", item });
      res.status(201).json(item);
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  });

  router.put("/:id", requireRole("admin", "faculty"), async (req, res) => {
    try {
      const item = await Assessment.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
      if (!item) return res.status(404).json({ error: "Not found" });
      io.emit("assessments:changed", { type: "updated", item });
      res.json(item);
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  });

  router.delete("/:id", requireRole("admin", "faculty"), async (req, res) => {
    const item = await Assessment.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ error: "Not found" });
    io.emit("assessments:changed", { type: "deleted", id: req.params.id });
    res.json({ success: true });
  });

  return router;
}