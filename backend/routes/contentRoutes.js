import { Router } from "express";
import ContentFile from "../models/ContentFile.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

export default function contentRoutes(io) {
  const router = Router();
  router.use(requireAuth);

  router.get("/", requireRole("admin", "faculty", "student"), async (req, res) => {
    const items = await ContentFile.find().sort({ createdAt: -1 });
    res.json(items);
  });

  router.post("/", requireRole("admin", "faculty"), async (req, res) => {
    try {
      const item = await ContentFile.create(req.body);
      io.emit("content:changed", { type: "created", item });
      res.status(201).json(item);
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  });

  router.delete("/:id", requireRole("admin", "faculty"), async (req, res) => {
    const item = await ContentFile.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ error: "Not found" });
    io.emit("content:changed", { type: "deleted", id: req.params.id });
    res.json({ success: true });
  });

  return router;
}