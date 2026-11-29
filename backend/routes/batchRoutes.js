import { Router } from "express";
import Batch from "../models/Batch.js";
import AuditLog from "../models/AuditLog.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

export default function batchRoutes(io) {
  const router = Router();
  router.use(requireAuth);

  router.get("/", requireRole("admin", "faculty", "student"), async (req, res) => {
    const items = await Batch.find().sort({ createdAt: -1 });
    res.json(items);
  });

  router.post("/", requireRole("admin"), async (req, res) => {
    try {
      const item = await Batch.create(req.body);
      await AuditLog.create({ admin: req.user.name, action: "Created batch", target: item.name, module: "Batches" });
      io.emit("batches:changed", { type: "created", item });
      res.status(201).json(item);
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  });

  router.put("/:id", requireRole("admin"), async (req, res) => {
    try {
      const item = await Batch.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
      if (!item) return res.status(404).json({ error: "Not found" });
      io.emit("batches:changed", { type: "updated", item });
      res.json(item);
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  });

  router.delete("/:id", requireRole("admin"), async (req, res) => {
    const item = await Batch.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ error: "Not found" });
    await AuditLog.create({ admin: req.user.name, action: "Deleted batch", target: item.name, module: "Batches" });
    io.emit("batches:changed", { type: "deleted", id: req.params.id });
    res.json({ success: true });
  });

  return router;
}