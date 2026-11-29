import { Router } from "express";
import Survey from "../models/Survey.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

export default function surveyRoutes(io) {
  const router = Router();
  router.use(requireAuth);
  router.get("/", requireRole("admin", "faculty", "student"), async (req, res) => {
    res.json(await Survey.find().sort({ createdAt: -1 }));
  });
  router.post("/", requireRole("admin", "faculty"), async (req, res) => {
    try {
      const item = await Survey.create(req.body);
      io.emit("surveys:changed", { type: "created", item });
      res.status(201).json(item);
    } catch (err) { res.status(400).json({ error: err.message }); }
  });
  return router;
}