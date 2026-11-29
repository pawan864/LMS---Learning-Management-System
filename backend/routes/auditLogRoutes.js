import { Router } from "express";
import AuditLog from "../models/AuditLog.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

export default function auditLogRoutes() {
  const router = Router();
  router.use(requireAuth);

  router.get("/", requireRole("admin"), async (req, res) => {
    const logs = await AuditLog.find().sort({ createdAt: -1 }).limit(200);
    res.json(logs);
  });

  return router;
}