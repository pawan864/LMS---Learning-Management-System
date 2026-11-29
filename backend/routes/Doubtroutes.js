import { Router } from "express";
import Doubt from "../models/Doubt.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

export default function doubtRoutes(io) {
  const router = Router();
  router.use(requireAuth);

  router.get("/", requireRole("student", "faculty", "admin"), async (req, res) => {
    const filter = req.user.role === "student" ? { studentEmail: req.user.email } : {};
    res.json(await Doubt.find(filter).sort({ createdAt: -1 }));
  });

  router.post("/", requireRole("student"), async (req, res) => {
    try {
      const item = await Doubt.create({ ...req.body, studentEmail: req.user.email, studentName: req.user.name });
      io.emit("doubts:changed", { type: "created", item });
      res.status(201).json(item);
    } catch (err) { res.status(400).json({ error: err.message }); }
  });

  router.put("/:id", requireRole("faculty", "admin"), async (req, res) => {
    try {
      const item = await Doubt.findByIdAndUpdate(req.params.id, { ...req.body, repliedBy: req.user.name, status: "answered" }, { new: true, runValidators: true });
      if (!item) return res.status(404).json({ error: "Not found" });
      io.emit("doubts:changed", { type: "updated", item });
      res.json(item);
    } catch (err) { res.status(400).json({ error: err.message }); }
  });

  return router;
}