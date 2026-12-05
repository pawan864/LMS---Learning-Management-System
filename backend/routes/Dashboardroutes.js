import { Router } from "express";
import User from "../models/User.js";
import Batch from "../models/Batch.js";
import SystemAlert from "../models/Systemalert.js";
import RevenueRecord from "../models/RevenueRecord.js";
import EnrollmentRecord from "../models/EnrollmentRecord.js";
import ExamCategoryStat from "../models/ExamCategoryStat.js";
import Attendance from "../models/Attendance.js";
import Testresult from "../models/Testresult.js";
import Assignment from "../models/Assignment.js";
import Livesession from "../models/Livesession.js";
import Assignmentsubmission from "../models/Assignmentsubmission.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

export default function dashboardRoutes(io) {
  const router = Router();
  router.use(requireAuth);

  router.get("/", requireRole("admin"), async (req, res) => {
    const [totalStudents, activeFaculty, activeBatches, enrollments, examCategories, alerts] = await Promise.all([
      User.countDocuments({ role: "student" }),
      User.countDocuments({ role: "faculty" }),
      Batch.countDocuments({ status: "Active" }),
      EnrollmentRecord.find().sort({ _id: 1 }),
      ExamCategoryStat.find(),
      SystemAlert.find({ resolved: false }).sort({ createdAt: -1 }),
    ]);
    res.json({ totalStudents, activeFaculty, activeBatches, enrollments, examCategories, alerts });
  });

  router.get("/student", requireRole("student"), async (req, res) => {
    try {
      const email = req.user.email;
      const batch = req.user.batch || "";

      // 1. Attendance (mock calculation for demo, typically aggregate over records)
      const attendance = await Attendance.find({ email });
      const attendancePct = attendance.length ? Math.round((attendance.filter(a => a.status === "Present").length / attendance.length) * 100) : 0;

      // 2. Last Test Rank
      const lastTest = await Testresult.findOne({ email }).sort({ date: -1 });
      const lastTestRank = lastTest?.rank ? `#${lastTest.rank}` : "N/A";

      // 3. Pending Assignments (Assignments in batch not yet submitted)
      const allAssignments = await Assignment.find({ batch });
      const mySubmissions = await Assignmentsubmission.find({ email });
      const submittedIds = new Set(mySubmissions.map(s => s.assignmentId?.toString()));
      const pendingCount = allAssignments.filter(a => !submittedIds.has(a._id.toString())).length;

      // 4. Next Live Class
      const nextClass = await Livesession.findOne({ batch, date: { $gte: new Date().toISOString() } }).sort({ date: 1 });
      const nextLiveClassTime = nextClass ? new Date(nextClass.date).toLocaleDateString() : "None";

      res.json({
        attendancePct: attendancePct > 0 ? `${attendancePct}%` : "—",
        lastTestRank,
        pendingAssignments: String(pendingCount),
        nextLiveClass: nextLiveClassTime
      });
    } catch (err) {
      console.error(err);
      // Fallback response for dashboard
      res.json({ attendancePct: "—", lastTestRank: "—", pendingAssignments: "—", nextLiveClass: "—" });
    }
  });

  router.put("/alerts/:id/resolve", requireRole("admin"), async (req, res) => {
    const item = await SystemAlert.findByIdAndUpdate(req.params.id, { resolved: true }, { new: true });
    if (!item) return res.status(404).json({ error: "Not found" });
    io.emit("alerts:changed", { type: "resolved", id: req.params.id });
    res.json(item);
  });

  router.get("/faculty", requireRole("faculty"), async (req, res) => {
    try {
      const email = req.user.email;
      const facultyIdentifiers = [email, req.user.name].filter(Boolean);
      
      const totalStudents = await User.countDocuments({ role: "student" });
      const classesToday = await Livesession.countDocuments({ faculty: { $in: facultyIdentifiers }, status: { $in: ["Scheduled", "Live"] } });
      const pendingGrades = await Assignmentsubmission.countDocuments({ grade: null });
      
      const { default: Doubt } = await import("../models/Doubt.js");
      const { default: Announcement } = await import("../models/Announcement.js");
      const openDoubts = await Doubt.countDocuments({ status: "pending" });
      const doubtsList = await Doubt.find({ status: "pending" }).sort({ createdAt: -1 }).limit(5);
      const classesList = await Livesession.find({ faculty: { $in: facultyIdentifiers }, status: { $in: ["Scheduled", "Live"] } }).sort({ createdAt: 1 }).limit(5);

      const announcements = await Announcement.find({ audience: { $in: ["Faculty", "All"] } }).sort({ createdAt: -1 }).limit(3);

      res.json({
        totalStudents,
        classesToday,
        pendingGrades,
        openDoubts,
        classesList,
        doubtsList,
        announcements,
        performanceMetrics: [
          { batch: "JEE 2025 - A", averageScore: 78, trend: "+2.4%" },
          { batch: "NEET 2025 - B", averageScore: 65, trend: "-1.2%" },
          { batch: "JEE 2026 - C", averageScore: 82, trend: "+4.1%" }
        ]
      });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Internal Error" });
    }
  });

  return router;
}