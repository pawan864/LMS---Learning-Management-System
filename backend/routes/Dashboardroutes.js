import { Router } from "express";
import User from "../models/User.js";
import Batch from "../models/Batch.js";
import SystemAlert from "../models/Systemalert.js";
import RevenueRecord from "../models/RevenueRecord.js";
import EnrollmentRecord from "../models/EnrollmentRecord.js";
import ExamCategoryStat from "../models/ExamCategoryStat.js";
import Attendance from "../models/Attendance.js";
import Testresult from "../models/Testresult.js";
import Examresult from "../models/Examresult.js";
import Assignment from "../models/Assignment.js";
import Livesession from "../models/Livesession.js";
import Assignmentsubmission from "../models/Assignmentsubmission.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

function parsePercentValue(raw) {
  if (raw == null) return null;
  const s = String(raw).trim();
  if (!s) return null;
  const fracMatch = s.match(/^(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)/);
  if (fracMatch) {
    const num = Number(fracMatch[1]);
    const den = Number(fracMatch[2]);
    if (den > 0) return Math.round((num / den) * 100);
  }
  const numMatch = s.match(/(\d+(?:\.\d+)?)/);
  if (!numMatch) return null;
  const val = Number(numMatch[1]);
  return Number.isFinite(val) ? Math.round(Math.min(100, Math.max(0, val))) : null;
}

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

      const { default: Doubt } = await import("../models/Doubt.js");
      const { default: Announcement } = await import("../models/Announcement.js");

      const [
        facultyUser,
        totalStudents,
        classesToday,
        pendingGrades,
        openDoubts,
        doubtsList,
        classesList,
        announcements,
        allBatches,
        allStudents,
        examResults,
        testResults,
        attendanceLogs,
      ] = await Promise.all([
        User.findById(req.user.id),
        User.countDocuments({ role: "student" }),
        Livesession.countDocuments({ faculty: { $in: facultyIdentifiers }, status: { $in: ["Scheduled", "Live"] } }),
        Assignmentsubmission.countDocuments({ grade: null }),
        Doubt.countDocuments({ status: "pending" }),
        Doubt.find({ status: "pending" }).sort({ createdAt: -1 }).limit(5),
        Livesession.find({ faculty: { $in: facultyIdentifiers }, status: { $in: ["Scheduled", "Live"] } }).sort({ createdAt: 1 }).limit(5),
        Announcement.find({ audience: { $in: ["Faculty", "All"] } }).sort({ createdAt: -1 }).limit(3),
        Batch.find().sort({ createdAt: -1 }),
        User.find({ role: "student" }, "email batch"),
        Examresult.find().sort({ createdAt: -1 }),
        Testresult.find().sort({ createdAt: -1 }),
        Attendance.find().sort({ createdAt: -1 }),
      ]);

      // Map studentEmail -> batch and count students per batch
      const studentBatchByEmail = new Map();
      const studentCountByBatch = new Map();
      for (const s of allStudents) {
        const b = (s.batch || "").trim();
        if (s.email) studentBatchByEmail.set(s.email.toLowerCase(), b);
        if (b && b !== "Unassigned") {
          studentCountByBatch.set(b, (studentCountByBatch.get(b) || 0) + 1);
        }
      }

      // Group test results by student's batch (sorted newest first)
      const testPctByBatch = new Map();
      for (const tr of testResults) {
        const b = studentBatchByEmail.get((tr.studentEmail || "").toLowerCase());
        if (!b || !tr.total) continue;
        const pct = Math.round((tr.score / tr.total) * 100);
        if (!testPctByBatch.has(b)) testPctByBatch.set(b, []);
        testPctByBatch.get(b).push(pct);
      }

      // Group exam results by batch (sorted newest first)
      const examPctByBatch = new Map();
      for (const er of examResults) {
        const b = (er.batch || "").trim();
        const pct = parsePercentValue(er.avgScore);
        if (!b || pct === null) continue;
        if (!examPctByBatch.has(b)) examPctByBatch.set(b, []);
        examPctByBatch.get(b).push(pct);
      }

      // Group attendance rates by batch
      const attPctByBatch = new Map();
      for (const a of attendanceLogs) {
        const b = (a.batch || "").trim();
        if (!b || !a.total) continue;
        const pct = Math.round((a.present / a.total) * 100);
        if (!attPctByBatch.has(b)) attPctByBatch.set(b, []);
        attPctByBatch.get(b).push(pct);
      }

      // Prioritize faculty's assigned batches, then academy active batches, then any batch present in results/attendance
      const orderedNames = [];
      const seen = new Set();
      const pushBatchName = (name) => {
        const clean = (name || "").trim();
        if (!clean || clean === "Unassigned" || seen.has(clean)) return;
        seen.add(clean);
        orderedNames.push(clean);
      };

      const facultyAssigned = Array.isArray(facultyUser?.assignedBatches) ? facultyUser.assignedBatches : [];
      facultyAssigned.forEach(pushBatchName);
      allBatches.filter((b) => facultyIdentifiers.includes(b.faculty)).forEach((b) => pushBatchName(b.name));
      allBatches.filter((b) => b.status === "Active").forEach((b) => pushBatchName(b.name));
      for (const k of examPctByBatch.keys()) pushBatchName(k);
      for (const k of testPctByBatch.keys()) pushBatchName(k);
      for (const k of attPctByBatch.keys()) pushBatchName(k);

      const batchMetaMap = new Map(allBatches.map((b) => [b.name, b]));

      const performanceMetrics = orderedNames.slice(0, 6).map((batchName) => {
        const testList = testPctByBatch.get(batchName) || [];
        const examList = examPctByBatch.get(batchName) || [];
        const attList = attPctByBatch.get(batchName) || [];
        const meta = batchMetaMap.get(batchName);

        const scores = testList.length > 0 ? testList : examList;
        const averageScore =
          scores.length > 0
            ? Math.round(scores.reduce((sum, v) => sum + v, 0) / scores.length)
            : null;
        const attendancePct =
          attList.length > 0
            ? Math.round(attList.reduce((sum, v) => sum + v, 0) / attList.length)
            : null;

        let trend = "Live";
        if (scores.length >= 2) {
          const delta = scores[0] - scores[1];
          trend = delta > 0 ? `+${delta}%` : delta < 0 ? `${delta}%` : "0%";
        } else if (attendancePct !== null && attList.length >= 2) {
          const delta = attList[0] - attList[1];
          trend = delta > 0 ? `+${delta}% Att` : delta < 0 ? `${delta}% Att` : "Steady";
        } else if (scores.length === 1) {
          trend = "Latest";
        }

        const studentsCount = studentCountByBatch.get(batchName) ?? meta?.students ?? 0;

        return {
          batch: batchName,
          averageScore,
          attendancePct,
          studentsCount,
          trend,
          source: testList.length > 0 ? "Test Scores" : examList.length > 0 ? "Exam Results" : attendancePct !== null ? "Attendance Only" : "Awaiting Scores",
        };
      });

      res.json({
        totalStudents,
        classesToday,
        pendingGrades,
        openDoubts,
        classesList,
        doubtsList,
        announcements,
        performanceMetrics,
      });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Internal Error" });
    }
  });

  return router;
}