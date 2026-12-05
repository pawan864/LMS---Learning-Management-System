import { Router } from "express";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import User from "../models/User.js";
import Livesession from "../models/Livesession.js";
import Assignment from "../models/Assignment.js";
import Assignmentsubmission from "../models/Assignmentsubmission.js";
import Doubt from "../models/Doubt.js";
import Batch from "../models/Batch.js";
import Test from "../models/Test.js";
import Announcement from "../models/Announcement.js";
import Recordedvideo from "../models/Recordedvideo.js";
import Attendance from "../models/Attendance.js";
import AuditLog from "../models/AuditLog.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

function mapFaculty(f) {
  const assignedBatches = Array.isArray(f.assignedBatches) ? f.assignedBatches : [];
  return {
    _id: f._id,
    name: f.name,
    uid: `FAC${f.displayId}`,
    displayId: f.displayId,
    email: f.email,
    contact: f.contact || "",
    subject: f.subject || "Unassigned",
    batch: f.batch || assignedBatches[0] || "",
    assignedBatches,
    batches: assignedBatches.length > 0 ? assignedBatches.length : Number(f.batchesCount) || 0,
    qualification: f.qualification || "",
    experience: f.experience || "",
    notes: f.notes || "",
    mustChangePassword: Boolean(f.mustChangePassword),
    status: f.status || "Active",
    blockType: f.blockType || "None",
    blockReason: f.blockReason || "",
    blockUntil: f.blockUntil || null,
    createdAt: f.createdAt,
  };
}

async function generateUniqueDisplayId() {
  for (let attempt = 0; attempt < 15; attempt++) {
    const candidate = String(Math.floor(10000 + Math.random() * 90000));
    const exists = await User.findOne({ displayId: candidate });
    if (!exists) return candidate;
  }
  throw new Error("Could not generate a unique Faculty ID");
}

export default function facultyRoutes(io) {
  const router = Router();

  router.use(requireAuth);

  // GET /api/faculty
  router.get("/", requireRole("admin", "faculty"), async (req, res) => {
    const faculty = await User.find({ role: "faculty" }).sort({ createdAt: -1 });
    res.json(faculty.map(mapFaculty));
  });

  // GET /api/faculty/me/profile  (logged-in faculty's live profile & real-time teaching stats)
  router.get("/me/profile", requireRole("faculty", "admin"), async (req, res) => {
    try {
      const f = await User.findById(req.user.id);
      if (!f) return res.status(404).json({ error: "User not found" });

      const mapped = mapFaculty(f);
      const identifiers = [f.email, f.name].filter(Boolean);
      const subjectMatch = f.subject && f.subject !== "Unassigned" ? f.subject : null;

      const sessionQuery = subjectMatch
        ? { $or: [{ faculty: { $in: identifiers } }, { subject: subjectMatch }] }
        : { faculty: { $in: identifiers } };

      const doubtResolvedQuery = subjectMatch
        ? { status: "answered", $or: [{ repliedBy: { $in: identifiers } }, { subject: subjectMatch }] }
        : { status: "answered", repliedBy: { $in: identifiers } };

      const Content = mongoose.models.Content;

      const [
        totalStudents,
        classesCount,
        liveNowCount,
        assignmentsCount,
        doubtsResolved,
        doubtsOpen,
        uploadsCount,
        allBatches,
      ] = await Promise.all([
        User.countDocuments({ role: "student" }),
        Livesession.countDocuments(sessionQuery),
        Livesession.countDocuments({ ...sessionQuery, status: "Live" }),
        Assignment.countDocuments({ faculty: { $in: identifiers } }),
        Doubt.countDocuments(doubtResolvedQuery),
        Doubt.countDocuments(
          subjectMatch ? { status: "pending", subject: subjectMatch } : { status: "pending" }
        ),
        Content ? Content.countDocuments({ faculty: { $in: identifiers } }) : Promise.resolve(0),
        Batch.find({ $or: [{ faculty: { $in: identifiers } }, { name: { $in: mapped.assignedBatches } }] }),
      ]);

      const batchStudentsSum = allBatches.reduce((sum, b) => sum + (Number(b.students) || 0), 0);

      res.json({
        profile: mapped,
        stats: {
          activeBatches: mapped.assignedBatches.length || allBatches.length || mapped.batches,
          studentsReached: batchStudentsSum > 0 ? batchStudentsSum : totalStudents,
          classesCount,
          liveNowCount,
          assignmentsCount,
          doubtsResolved,
          doubtsOpen,
          uploadsCount,
        },
      });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // PUT /api/faculty/me/profile  (logged-in faculty updates own editable details)
  router.put("/me/profile", requireRole("faculty", "admin"), async (req, res) => {
    try {
      const updates = {};
      if (typeof req.body.name === "string" && req.body.name.trim()) {
        updates.name = req.body.name.trim();
      }
      if (typeof req.body.subject === "string") {
        updates.subject = req.body.subject.trim() || "Unassigned";
      }
      if (typeof req.body.contact === "string") {
        updates.contact = req.body.contact.trim();
      }
      if (typeof req.body.qualification === "string") {
        updates.qualification = req.body.qualification.trim();
      }
      if (typeof req.body.experience === "string") {
        updates.experience = req.body.experience.trim();
      }
      if (Array.isArray(req.body.assignedBatches)) {
        updates.assignedBatches = req.body.assignedBatches.map((b) => String(b).trim()).filter(Boolean);
        updates.batchesCount = updates.assignedBatches.length;
        updates.batch = updates.assignedBatches[0] || "";
      }

      const member = await User.findByIdAndUpdate(req.user.id, updates, {
        new: true,
        runValidators: true,
      });
      if (!member) return res.status(404).json({ error: "User not found" });

      const mapped = mapFaculty(member);
      io.emit("faculty:changed", { type: "updated", member: mapped });
      res.json({ profile: mapped });
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  });

  // GET /api/faculty/:id/dashboard  (admin only — full view of one faculty member)
  router.get("/:id/dashboard", requireRole("admin"), async (req, res) => {
    try {
      const f = await User.findOne({ _id: req.params.id, role: "faculty" });
      if (!f) return res.status(404).json({ error: "Faculty member not found" });

      const mapped = mapFaculty(f);
      const identifiers = [f.email, f.name].filter(Boolean);
      const subjectMatch = f.subject && f.subject !== "Unassigned" ? f.subject : null;

      const sessionQuery = subjectMatch
        ? { $or: [{ faculty: { $in: identifiers } }, { subject: subjectMatch }] }
        : { faculty: { $in: identifiers } };

      const [
        totalStudents,
        allBatches,
        facultySessions,
        allSessions,
        facultyAssignments,
        allAssignments,
        pendingGrades,
        allDoubts,
        allTests,
        announcements,
        videos,
        attendanceLogs,
      ] = await Promise.all([
        User.countDocuments({ role: "student" }),
        Batch.find().sort({ createdAt: -1 }),
        Livesession.find(sessionQuery).sort({ createdAt: -1 }),
        Livesession.find().sort({ createdAt: -1 }).limit(20),
        Assignment.find({ faculty: { $in: identifiers } }).sort({ createdAt: -1 }),
        Assignment.find().sort({ createdAt: -1 }).limit(20),
        Assignmentsubmission.countDocuments({ grade: null }),
        Doubt.find().sort({ createdAt: -1 }).limit(30),
        Test.find().sort({ createdAt: -1 }).limit(20),
        Announcement.find({ audience: { $in: ["Faculty", "All"] } }).sort({ createdAt: -1 }).limit(10),
        Recordedvideo.find().sort({ createdAt: -1 }).limit(20),
        Attendance.find().sort({ createdAt: -1 }).limit(15),
      ]);

      const Content = mongoose.models.Content;
      const uploads = Content
        ? await Content.find({ faculty: { $in: identifiers } }).sort({ createdAt: -1 })
        : [];
      const allUploads = Content && uploads.length === 0
        ? await Content.find().sort({ createdAt: -1 }).limit(15)
        : uploads;

      const relevantDoubts = subjectMatch
        ? allDoubts.filter((d) => (d.subject || "").toLowerCase() === subjectMatch.toLowerCase())
        : allDoubts;

      const assignedBatchSet = new Set(mapped.assignedBatches);
      const facultyBatches = allBatches.filter(
        (b) => assignedBatchSet.has(b.name) || identifiers.includes(b.faculty)
      );

      res.json({
        faculty: mapped,
        stats: {
          totalStudents,
          classesCount: facultySessions.length,
          liveOrScheduledCount: facultySessions.filter((s) => s.status !== "Ended").length,
          pendingGrades,
          openDoubts: (relevantDoubts.length > 0 ? relevantDoubts : allDoubts).filter((d) => d.status === "pending").length,
          assignmentsCount: facultyAssignments.length,
          uploadsCount: uploads.length,
          assignedBatchesCount: facultyBatches.length || mapped.batches,
        },
        classesList: facultySessions.length > 0 ? facultySessions : allSessions,
        facultyClassesOnly: facultySessions,
        assignments: facultyAssignments.length > 0 ? facultyAssignments : allAssignments,
        facultyAssignmentsOnly: facultyAssignments,
        doubts: relevantDoubts.length > 0 ? relevantDoubts : allDoubts,
        allDoubts,
        tests: allTests,
        uploads: uploads.length > 0 ? uploads : allUploads,
        videos: subjectMatch
          ? videos.filter((v) => (v.subject || "").toLowerCase() === subjectMatch.toLowerCase())
          : videos,
        announcements,
        batches: allBatches,
        facultyBatches,
        attendanceLogs,
      });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: err.message });
    }
  });

  // POST /api/faculty  (admin only)
  router.post("/", requireRole("admin"), async (req, res) => {
    try {
      const {
        name,
        email,
        password,
        subject,
        contact,
        assignedBatches,
        batchesCount,
        qualification,
        experience,
        notes,
        status,
      } = req.body;

      if (!name?.trim()) return res.status(400).json({ error: "Faculty name is required" });

      const displayId = await generateUniqueDisplayId();
      const normalizedEmail = (email?.trim() || `faculty${displayId}@gcw.in`).toLowerCase();
      const existingEmail = await User.findOne({ email: normalizedEmail });
      if (existingEmail) return res.status(409).json({ error: "Email already registered" });

      const rawPassword = typeof password === "string" ? password.trim() : "";
      if (rawPassword && rawPassword.length < 6) {
        return res.status(400).json({ error: "Password must be at least 6 characters" });
      }
      const passwordHash = await bcrypt.hash(rawPassword || "faculty@123", 10);
      const batchList = Array.isArray(assignedBatches)
        ? assignedBatches.map((b) => String(b).trim()).filter(Boolean)
        : [];

      const member = await User.create({
        name: name.trim(),
        email: normalizedEmail,
        passwordHash,
        role: "faculty",
        displayId,
        contact: contact || "",
        subject: subject?.trim() || "Unassigned",
        assignedBatches: batchList,
        batchesCount: batchList.length || Number(batchesCount) || 0,
        batch: batchList[0] || "",
        qualification: qualification || "",
        experience: experience || "",
        notes: notes || "",
        mustChangePassword: req.body.mustChangePassword !== undefined ? Boolean(req.body.mustChangePassword) : true,
        status: status || "Active",
      });

      await AuditLog.create({
        admin: req.user.name,
        action: "Created faculty member",
        target: `${member.name} (FAC${member.displayId})`,
        module: "Faculty Management",
      });

      const mapped = mapFaculty(member);
      io.emit("faculty:changed", { type: "created", member: mapped });
      res.status(201).json(mapped);
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  });

  // PUT /api/faculty/:id  (admin only)
  router.put("/:id", requireRole("admin"), async (req, res) => {
    try {
      const updates = { ...req.body };
      delete updates.role;
      delete updates._id;
      delete updates.uid;
      delete updates.displayId;

      if (typeof updates.password === "string" && updates.password.trim().length > 0) {
        if (updates.password.trim().length < 6) {
          return res.status(400).json({ error: "Password must be at least 6 characters" });
        }
        updates.passwordHash = await bcrypt.hash(updates.password.trim(), 10);
        updates.mustChangePassword = true;
      }
      delete updates.password;

      if (typeof updates.email === "string") {
        updates.email = updates.email.trim().toLowerCase();
      }
      if (Array.isArray(updates.assignedBatches)) {
        updates.assignedBatches = updates.assignedBatches.map((b) => String(b).trim()).filter(Boolean);
        updates.batchesCount = updates.assignedBatches.length;
        updates.batch = updates.assignedBatches[0] || "";
      }

      const member = await User.findOneAndUpdate(
        { _id: req.params.id, role: "faculty" },
        updates,
        { new: true, runValidators: true }
      );
      if (!member) return res.status(404).json({ error: "Faculty member not found" });

      await AuditLog.create({
        admin: req.user.name,
        action: "Updated faculty profile",
        target: `${member.name} (FAC${member.displayId})`,
        module: "Faculty Management",
      });

      const mapped = mapFaculty(member);
      io.emit("faculty:changed", { type: "updated", member: mapped });
      res.json(mapped);
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  });

  // DELETE /api/faculty/:id  (admin only)
  router.delete("/:id", requireRole("admin"), async (req, res) => {
    const member = await User.findOneAndDelete({ _id: req.params.id, role: "faculty" });
    if (!member) return res.status(404).json({ error: "Faculty member not found" });
    await AuditLog.create({
      admin: req.user.name,
      action: "Deleted faculty member",
      target: `${member.name} (FAC${member.displayId})`,
      module: "Faculty Management",
    });
    io.emit("faculty:changed", { type: "deleted", id: req.params.id });
    res.json({ success: true });
  });

  return router;
}
