import { Router } from "express";
import CourseProgress from "../models/CourseProgress.js";
import StudyHour from "../models/StudyHour.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

export default function courseProgressRoutes(io) {
  const router = Router();
  router.use(requireAuth);

  router.get("/", requireRole("student"), async (req, res) => {
    res.json(await CourseProgress.find({ studentEmail: req.user.email }));
  });
  router.post("/", requireRole("student", "faculty", "admin"), async (req, res) => {
    try {
      const item = await CourseProgress.create(req.body);
      io.emit("course-progress:changed", { type: "created", item });
      res.status(201).json(item);
    } catch (err) { res.status(400).json({ error: err.message }); }
  });

  router.get("/study-hours", requireRole("student"), async (req, res) => {
    res.json(await StudyHour.find({ studentEmail: req.user.email }).sort({ createdAt: 1 }));
  });
  router.post("/study-hours", requireRole("student"), async (req, res) => {
    try {
      const item = await StudyHour.create({ ...req.body, studentEmail: req.user.email });
      res.status(201).json(item);
    } catch (err) { res.status(400).json({ error: err.message }); }
  });

  return router;
}