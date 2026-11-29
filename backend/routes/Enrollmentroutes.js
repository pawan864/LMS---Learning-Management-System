import { Router } from "express";
import EnrollmentRequest from "../models/Enrollmentrequest.js";
import BatchTransfer from "../models/Batchtransfer.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

export default function enrollmentRoutes(io) {
  const router = Router();
  router.use(requireAuth);

  router.get("/requests", requireRole("admin", "faculty"), async (req, res) => {
    res.json(await EnrollmentRequest.find().sort({ createdAt: -1 }));
  });
  router.post("/requests", requireRole("admin", "student"), async (req, res) => {
    try {
      const item = await EnrollmentRequest.create(req.body);
      io.emit("enrollment-requests:changed", { type: "created", item });
      res.status(201).json(item);
    } catch (err) { res.status(400).json({ error: err.message }); }
  });
  router.put("/requests/:id", requireRole("admin", "faculty"), async (req, res) => {
    try {
      const item = await EnrollmentRequest.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
      if (!item) return res.status(404).json({ error: "Not found" });
      io.emit("enrollment-requests:changed", { type: "updated", item });
      res.json(item);
    } catch (err) { res.status(400).json({ error: err.message }); }
  });

  router.get("/transfers", requireRole("admin"), async (req, res) => {
    res.json(await BatchTransfer.find().sort({ createdAt: -1 }));
  });
  router.post("/transfers", requireRole("admin", "student"), async (req, res) => {
    try {
      const item = await BatchTransfer.create(req.body);
      io.emit("batch-transfers:changed", { type: "created", item });
      res.status(201).json(item);
    } catch (err) { res.status(400).json({ error: err.message }); }
  });
  router.put("/transfers/:id", requireRole("admin"), async (req, res) => {
    try {
      const item = await BatchTransfer.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
      if (!item) return res.status(404).json({ error: "Not found" });
      io.emit("batch-transfers:changed", { type: "updated", item });
      res.json(item);
    } catch (err) { res.status(400).json({ error: err.message }); }
  });

  return router;
}