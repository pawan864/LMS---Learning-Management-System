import { Router } from "express";
import LiveSession from "../models/LiveSession.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

export default function liveSessionRoutes(io) {
  const router = Router();
  router.use(requireAuth);
  router.get("/", requireRole("admin", "faculty", "student"), async (req, res) => {
    res.json(await LiveSession.find().sort({ createdAt: -1 }));
  });
  router.post("/", requireRole("admin", "faculty"), async (req, res) => {
    try {
      const item = await LiveSession.create(req.body);
      io.emit("live-sessions:changed", { type: "created", item });
      res.status(201).json(item);
    } catch (err) { res.status(400).json({ error: err.message }); }
  });
  router.put("/:id", requireRole("admin", "faculty"), async (req, res) => {
    try {
      const item = await LiveSession.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
      if (!item) return res.status(404).json({ error: "Not found" });
      io.emit("live-sessions:changed", { type: "updated", item });
      res.json(item);
    } catch (err) { res.status(400).json({ error: err.message }); }
  });
  return router;
}