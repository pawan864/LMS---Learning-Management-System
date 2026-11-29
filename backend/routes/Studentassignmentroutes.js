import { Router } from "express";
import Assignment from "../models/Assignment.js";
import AssignmentSubmission from "../models/AssignmentSubmission.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

export default function studentAssignmentRoutes(io) {
  const router = Router();
  router.use(requireAuth);

  // Pending = admin/faculty Assignment records this student hasn't submitted yet
  router.get("/pending", requireRole("student"), async (req, res) => {
    const submitted = await AssignmentSubmission.find({ studentEmail: req.user.email }).distinct("assignmentId");
    const pending = await Assignment.find({ _id: { $nin: submitted } }).sort({ createdAt: -1 });
    res.json(pending);
  });

  router.get("/submitted", requireRole("student"), async (req, res) => {
    const items = await AssignmentSubmission.find({ studentEmail: req.user.email }).populate("assignmentId").sort({ createdAt: -1 });
    res.json(items);
  });

  router.post("/", requireRole("student"), async (req, res) => {
    try {
      const item = await AssignmentSubmission.create({ ...req.body, studentEmail: req.user.email });
      io.emit("assignment-submissions:changed", { type: "created", item });
      res.status(201).json(item);
    } catch (err) { res.status(400).json({ error: err.message }); }
  });

  return router;
}