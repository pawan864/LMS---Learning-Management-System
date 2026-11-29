import { Router } from "express";
import User from "../models/User.js";
import RevenueRecord from "../models/RevenueRecord.js";
import EnrollmentRecord from "../models/EnrollmentRecord.js";
import ExamCategoryStat from "../models/ExamCategoryStat.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

const router = Router();
router.use(requireAuth);

router.get("/", requireRole("admin"), async (req, res) => {
  const [revenue, enrollments, examCategories, totalStudents] = await Promise.all([
    RevenueRecord.find().sort({ _id: 1 }),
    EnrollmentRecord.find().sort({ _id: 1 }),
    ExamCategoryStat.find(),
    User.countDocuments({ role: "student" }),
  ]);
  res.json({ revenue, enrollments, examCategories, totalStudents });
});

export default router;