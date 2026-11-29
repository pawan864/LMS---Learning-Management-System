import { Router } from "express";
import CommunicationThread from "../models/CommunicationThread.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

export default function communicationRoutes(io) {
  const router = Router();
  router.use(requireAuth);

  router.get("/", requireRole("admin", "faculty", "student"), async (req, res) => {
    const items = await CommunicationThread.find().sort({ createdAt: -1 });
    res.json(items);
  });

  router.post("/", requireRole("admin", "faculty", "student"), async (req, res) => {
    try {
      const item = await CommunicationThread.create(req.body);
      io.emit("communication:changed", { type: "created", item });
      res.status(201).json(item);
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  });

  router.put("/:id", requireRole("admin", "faculty"), async (req, res) => {
    try {
      const item = await CommunicationThread.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
      if (!item) return res.status(404).json({ error: "Not found" });
      io.emit("communication:changed", { type: "updated", item });
      res.json(item);
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  });

  return router;
}