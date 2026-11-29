import { Router } from "express";
import ReportRecord from "../models/Reportrecord.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

export default function reportRoutes(io) {
  const router = Router();
  router.use(requireAuth);
  router.get("/", requireRole("admin", "faculty"), async (req, res) => {
    res.json(await ReportRecord.find().sort({ createdAt: -1 }));
  });
  // Records that a report was generated. Actual PDF generation/export is a
  // separate concern — this just gives you a real, persisted history list.
  router.post("/", requireRole("admin", "faculty"), async (req, res) => {
    try {
      const item = await ReportRecord.create(req.body);
      io.emit("reports:changed", { type: "created", item });
      res.status(201).json(item);
    } catch (err) { res.status(400).json({ error: err.message }); }
  });
  return router;
}