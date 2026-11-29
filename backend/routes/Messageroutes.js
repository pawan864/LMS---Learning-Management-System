import { Router } from "express";
import Message from "../models/Message.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

export default function messageRoutes(io) {
  const router = Router();
  router.use(requireAuth);

  router.get("/", requireRole("student", "faculty", "admin"), async (req, res) => {
    res.json(
      await Message.find({
        $or: [{ toEmail: req.user.email }, { from: req.user.name }, { from: req.user.email }],
      })
        .sort({ createdAt: -1 })
        .limit(30)
    );
  });

  router.post("/", requireRole("student", "faculty", "admin"), async (req, res) => {
    try {
      const item = await Message.create(req.body);
      io.emit("messages:changed", { type: "created", item });
      res.status(201).json(item);
    } catch (err) { res.status(400).json({ error: err.message }); }
  });

  router.put("/:id/read", requireRole("student", "faculty", "admin"), async (req, res) => {
    const item = await Message.findByIdAndUpdate(req.params.id, { unread: false }, { new: true });
    if (!item) return res.status(404).json({ error: "Not found" });
    res.json(item);
  });

  return router;
}