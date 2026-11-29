import { Router } from "express";
import Course from "../models/Course.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

export default function courseRoutes(io) {
  const router = Router();
  router.use(requireAuth);
  router.get("/", requireRole("admin", "faculty", "student"), async (req, res) => {
    res.json(await Course.find().sort({ createdAt: -1 }));
  });
  router.post("/", requireRole("admin", "faculty"), async (req, res) => {
    try {
      const item = await Course.create(req.body);
      io.emit("courses:changed", { type: "created", item });
      res.status(201).json(item);
    } catch (err) { res.status(400).json({ error: err.message }); }
  });
  router.put("/:id", requireRole("admin", "faculty"), async (req, res) => {
    try {
      const item = await Course.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
      if (!item) return res.status(404).json({ error: "Not found" });
      io.emit("courses:changed", { type: "updated", item });
      res.json(item);
    } catch (err) { res.status(400).json({ error: err.message }); }
  });
  return router;
}