import { Router } from "express";
import Event from "../models/Event.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

export default function eventRoutes(io) {
  const router = Router();
  router.use(requireAuth);
  router.get("/", requireRole("admin", "faculty", "student"), async (req, res) => {
    res.json(await Event.find().sort({ createdAt: -1 }));
  });
  router.post("/", requireRole("admin", "faculty"), async (req, res) => {
    try {
      const item = await Event.create(req.body);
      io.emit("events:changed", { type: "created", item });
      res.status(201).json(item);
    } catch (err) { res.status(400).json({ error: err.message }); }
  });
  router.put("/:id", requireRole("admin", "faculty"), async (req, res) => {
    try {
      const item = await Event.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
      if (!item) return res.status(404).json({ error: "Not found" });
      io.emit("events:changed", { type: "updated", item });
      res.json(item);
    } catch (err) { res.status(400).json({ error: err.message }); }
  });
  return router;
}