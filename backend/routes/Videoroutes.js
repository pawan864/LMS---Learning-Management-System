import { Router } from "express";
import RecordedVideo from "../models/RecordedVideo.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

export default function videoRoutes(io) {
  const router = Router();
  router.use(requireAuth);
  router.get("/", requireRole("student", "faculty", "admin"), async (req, res) => {
    res.json(await RecordedVideo.find().sort({ createdAt: -1 }));
  });
  router.post("/", requireRole("faculty", "admin"), async (req, res) => {
    try {
      const item = await RecordedVideo.create(req.body);
      io.emit("videos:changed", { type: "created", item });
      res.status(201).json(item);
    } catch (err) { res.status(400).json({ error: err.message }); }
  });
  return router;
}