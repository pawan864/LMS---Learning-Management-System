import { Router } from "express";
import User from "../models/User.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

export default function facultyRoutes(io) {
  const router = Router();

  router.use(requireAuth);

  // GET /api/faculty
  router.get("/", requireRole("admin", "faculty"), async (req, res) => {
    const faculty = await User.find({ role: "faculty" }).sort({ createdAt: -1 });
    res.json(faculty.map(f => ({
      _id: f._id,
      name: f.name,
      uid: `FAC${f.displayId}`,
      subject: "Unassigned", // mock since not in user model
      batches: 0,
      status: "Active"
    })));
  });

  // POST /api/faculty  (admin only)
  router.post("/", requireRole("admin"), async (req, res) => {
    try {
      const member = await Faculty.create(req.body);
      io.emit("faculty:changed", { type: "created", member });
      res.status(201).json(member);
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  });

  // PUT /api/faculty/:id  (admin only)
  router.put("/:id", requireRole("admin"), async (req, res) => {
    try {
      const member = await Faculty.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
        runValidators: true,
      });
      if (!member) return res.status(404).json({ error: "Not found" });
      io.emit("faculty:changed", { type: "updated", member });
      res.json(member);
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  });

  // DELETE /api/faculty/:id  (admin only)
  router.delete("/:id", requireRole("admin"), async (req, res) => {
    const member = await User.findByIdAndDelete(req.params.id);
    if (!member) return res.status(404).json({ error: "Not found" });
    io.emit("faculty:changed", { type: "deleted", id: req.params.id });
    res.json({ success: true });
  });

  return router;
}