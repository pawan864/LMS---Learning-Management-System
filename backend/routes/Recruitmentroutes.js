import { Router } from "express";
import JobOpening from "../models/Jobopening.js";
import Applicant from "../models/Applicant.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

export default function recruitmentRoutes(io) {
  const router = Router();
  router.use(requireAuth);

  router.get("/openings", requireRole("admin", "faculty", "student"), async (req, res) => {
    res.json(await JobOpening.find().sort({ createdAt: -1 }));
  });
  router.post("/openings", requireRole("admin"), async (req, res) => {
    try {
      const item = await JobOpening.create(req.body);
      io.emit("openings:changed", { type: "created", item });
      res.status(201).json(item);
    } catch (err) { res.status(400).json({ error: err.message }); }
  });
  router.put("/openings/:id", requireRole("admin"), async (req, res) => {
    try {
      const item = await JobOpening.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
      if (!item) return res.status(404).json({ error: "Not found" });
      io.emit("openings:changed", { type: "updated", item });
      res.json(item);
    } catch (err) { res.status(400).json({ error: err.message }); }
  });

  router.get("/applicants", requireRole("admin"), async (req, res) => {
    res.json(await Applicant.find().sort({ createdAt: -1 }));
  });
  router.post("/applicants", requireRole("admin", "student"), async (req, res) => {
    try {
      const item = await Applicant.create(req.body);
      io.emit("applicants:changed", { type: "created", item });
      res.status(201).json(item);
    } catch (err) { res.status(400).json({ error: err.message }); }
  });
  router.put("/applicants/:id", requireRole("admin"), async (req, res) => {
    try {
      const item = await Applicant.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
      if (!item) return res.status(404).json({ error: "Not found" });
      io.emit("applicants:changed", { type: "updated", item });
      res.json(item);
    } catch (err) { res.status(400).json({ error: err.message }); }
  });

  return router;
}