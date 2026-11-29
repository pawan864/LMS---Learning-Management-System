import { Router } from "express";
import User from "../models/User.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

export default function studentRoutes(io) {
  const router = Router();

  router.use(requireAuth);

  // GET /api/students
  router.get("/", requireRole("admin", "faculty"), async (req, res) => {
    const students = await User.find({ role: "student" }).sort({ createdAt: -1 });
    // Map to frontend expected shape
    res.json(students.map(u => ({
      _id: u._id,
      name: u.name,
      uid: `STU${u.displayId}`,
      email: u.email,
      status: u.status || "Active",
      feeStatus: u.feeStatus || "Pending",
      batch: u.batch || "Unassigned",
      contact: u.contact || "—",
      guardian: u.guardian || "—",
      createdAt: u.createdAt,
      blockType: u.blockType || "None",
      blockReason: u.blockReason || "",
      blockUntil: u.blockUntil || null
    })));
  });

  // POST /api/students  (admin only)
  router.post("/", requireRole("admin"), async (req, res) => {
    try {
      const { name, batch, guardian, contact, status } = req.body;
      const displayId = String(Math.floor(10000 + Math.random() * 90000));
      const student = await User.create({ 
        name, 
        email: `student${displayId}@gcw.in`, 
        passwordHash: "dummy", 
        role: "student", 
        displayId,
        batch,
        guardian,
        contact,
        status: status || "Active"
      });
      io.emit("students:changed", { type: "created", student });
      res.status(201).json(student);
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  });

  // PUT /api/students/:id  (admin only)
  router.put("/:id", requireRole("admin"), async (req, res) => {
    try {
      const student = await User.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
        runValidators: true,
      });
      if (!student) return res.status(404).json({ error: "Not found" });
      io.emit("students:changed", { type: "updated", student });
      res.json(student);
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  });

  // DELETE /api/students/:id  (admin only)
  router.delete("/:id", requireRole("admin"), async (req, res) => {
    const student = await User.findByIdAndDelete(req.params.id);
    if (!student) return res.status(404).json({ error: "Not found" });
    io.emit("students:changed", { type: "deleted", id: req.params.id });
    res.json({ success: true });
  });

  return router;
}