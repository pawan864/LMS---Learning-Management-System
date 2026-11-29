import { Router } from "express";
import ContentSubmission from "../models/ContentSubmission.js";
import AuditLog from "../models/AuditLog.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

export default function contentManagementRoutes(io) {
  const router = Router();
  router.use(requireAuth);

  router.get("/", requireRole("admin", "faculty"), async (req, res) => {
    const items = await ContentSubmission.find().sort({ createdAt: -1 });
    res.json(items);
  });

  router.post("/", requireRole("admin", "faculty"), async (req, res) => {
    try {
      const item = await ContentSubmission.create(req.body);
      io.emit("content-review:changed", { type: "created", item });
      res.status(201).json(item);
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  });

  router.put("/:id", requireRole("admin"), async (req, res) => {
    try {
      const item = await ContentSubmission.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
      if (!item) return res.status(404).json({ error: "Not found" });
      await AuditLog.create({ admin: req.user.name, action: `${req.body.status}`, target: item.title, module: "Content Mgmt" });
      io.emit("content-review:changed", { type: "updated", item });
      res.json(item);
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  });

  return router;
}