import { Router } from "express";
import Assignment from "../models/Assignment.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

export default function assignmentRoutes(io) {
  const router = Router();
  router.use(requireAuth);

  router.get("/", requireRole("admin", "faculty"), async (req, res) => {
    const items = await Assignment.find().sort({ createdAt: -1 });
    res.json(items);
  });

  router.post("/", requireRole("admin", "faculty"), async (req, res) => {
    try {
      const item = await Assignment.create(req.body);
      io.emit("assignments:changed", { type: "created", item });
      res.status(201).json(item);
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  });

  router.put("/:id", requireRole("admin", "faculty"), async (req, res) => {
    try {
      const item = await Assignment.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
      if (!item) return res.status(404).json({ error: "Not found" });
      io.emit("assignments:changed", { type: "updated", item });
      res.json(item);
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  });

  router.get("/submissions", requireRole("faculty", "admin"), async (req, res) => {
    try {
      const { default: AssignmentSubmission } = await import("../models/AssignmentSubmission.js");
      const { default: User } = await import("../models/User.js");
      const submissions = await AssignmentSubmission.find().populate("assignmentId").sort({ createdAt: -1 });
      
      const enriched = await Promise.all(submissions.map(async (s) => {
        const student = await User.findOne({ email: s.studentEmail });
        return {
          id: s._id.toString(),
          name: student ? student.name : "Unknown Student",
          uid: student ? (student.displayId ? `STU${student.displayId}` : "N/A") : "N/A",
          assignment: s.assignmentId ? s.assignmentId.title : "Unknown Assignment",
          submitted: new Date(s.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short" }),
          total: s.total || 20, // default if not set
          grade: s.marks
        };
      }));
      res.json(enriched);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  router.put("/submissions/:id/grade", requireRole("faculty", "admin"), async (req, res) => {
    try {
      const { default: AssignmentSubmission } = await import("../models/AssignmentSubmission.js");
      const sub = await AssignmentSubmission.findByIdAndUpdate(req.params.id, { 
        marks: req.body.grade, 
        feedback: req.body.feedback,
        status: "Graded" 
      }, { new: true });
      if (!sub) return res.status(404).json({ error: "Not found" });
      io.emit("submissions:changed", { type: "graded", id: sub._id.toString() });
      res.json(sub);
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  });

  return router;
}