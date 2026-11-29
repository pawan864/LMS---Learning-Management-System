import { Router } from "express";
import FeeRecord from "../models/FeeRecord.js";
import AuditLog from "../models/AuditLog.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

export default function feeRoutes(io) {
  const router = Router();
  router.use(requireAuth);
  router.get("/", requireRole("admin"), async (req, res) => {
    res.json(await FeeRecord.find({ status: "Overdue" }).sort({ createdAt: -1 }));
  });
  router.post("/", requireRole("admin"), async (req, res) => {
    try {
      const item = await FeeRecord.create(req.body);
      io.emit("fees:changed", { type: "created", item });
      res.status(201).json(item);
    } catch (err) { res.status(400).json({ error: err.message }); }
  });
  router.put("/:id", requireRole("admin"), async (req, res) => {
    try {
      const item = await FeeRecord.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
      if (!item) return res.status(404).json({ error: "Not found" });
      if (req.body.status === "Waived") {
        await AuditLog.create({ admin: req.user.name, action: "Waived fee", target: `${item.student} (₹${item.amountDue})`, module: "Fee Mgmt" });
      }
      io.emit("fees:changed", { type: "updated", item });
      res.json(item);
    } catch (err) { res.status(400).json({ error: err.message }); }
  });
  return router;
}