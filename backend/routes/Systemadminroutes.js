import { Router } from "express";
import ServiceHealth from "../models/ServiceHealth.js";
import Backup from "../models/Backup.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

export default function systemAdminRoutes(io) {
  const router = Router();
  router.use(requireAuth);

  router.get("/services", requireRole("admin"), async (req, res) => {
    res.json(await ServiceHealth.find());
  });

  router.get("/backups", requireRole("admin"), async (req, res) => {
    res.json(await Backup.find().sort({ createdAt: -1 }).limit(20));
  });
  router.post("/backups", requireRole("admin"), async (req, res) => {
    try {
      const item = await Backup.create(req.body);
      io.emit("backups:changed", { type: "created", item });
      res.status(201).json(item);
    } catch (err) { res.status(400).json({ error: err.message }); }
  });

  return router;
}