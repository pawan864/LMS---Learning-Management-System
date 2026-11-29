import { Router } from "express";
import GrievanceTicket from "../models/Grievanceticket.js";
import AuditLog from "../models/AuditLog.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

export default function grievanceRoutes(io) {
  const router = Router();
  router.use(requireAuth);
  router.get("/", requireRole("admin", "faculty", "student"), async (req, res) => {
    const query = req.user.role === "student" ? { raisedBy: req.user.name } : {};
    res.json(await GrievanceTicket.find(query).sort({ createdAt: -1 }));
  });
  router.post("/", requireRole("admin", "faculty", "student"), async (req, res) => {
    try {
      const item = await GrievanceTicket.create(req.body);
      io.emit("grievances:changed", { type: "created", item });
      res.status(201).json(item);
    } catch (err) { res.status(400).json({ error: err.message }); }
  });
  router.put("/:id", requireRole("admin", "faculty"), async (req, res) => {
    try {
      const item = await GrievanceTicket.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
      if (!item) return res.status(404).json({ error: "Not found" });
      if (req.body.status === "Resolved") {
        await AuditLog.create({ admin: req.user.name, action: "Resolved grievance", target: item.subject, module: "Grievance" });
      }
      io.emit("grievances:changed", { type: "updated", item });
      res.json(item);
    } catch (err) { res.status(400).json({ error: err.message }); }
  });
  return router;
}