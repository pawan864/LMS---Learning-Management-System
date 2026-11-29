import { Router } from "express";
import Certificate from "../models/Certificate.js";
import AuditLog from "../models/AuditLog.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

export default function certificateRoutes(io) {
  const router = Router();
  router.use(requireAuth);

  router.get("/", requireRole("admin", "faculty"), async (req, res) => {
    const items = await Certificate.find().sort({ createdAt: -1 });
    res.json(items);
  });

  router.post("/", requireRole("admin", "faculty", "student"), async (req, res) => {
    try {
      const item = await Certificate.create(req.body);
      io.emit("certificates:changed", { type: "created", item });
      res.status(201).json(item);
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  });

  router.put("/:id", requireRole("admin", "faculty"), async (req, res) => {
    try {
      const item = await Certificate.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
      if (!item) return res.status(404).json({ error: "Not found" });
      if (req.body.status === "Issued") {
        await AuditLog.create({ admin: req.user.name, action: "Issued certificate", target: `${item.student} — ${item.course}`, module: "Certificates" });
      }
      io.emit("certificates:changed", { type: "updated", item });
      res.json(item);
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  });

  return router;
}