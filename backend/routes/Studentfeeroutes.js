import { Router } from "express";
import StudentFeePayment from "../models/Studentfeepayment.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

export default function studentFeeRoutes(io) {
  const router = Router();
  router.use(requireAuth);

  router.get("/", requireRole("student", "admin"), async (req, res) => {
    const filter = req.user.role === "student" ? { studentEmail: req.user.email } : {};
    res.json(await StudentFeePayment.find(filter).sort({ createdAt: -1 }));
  });

  router.post("/", requireRole("student", "admin"), async (req, res) => {
    try {
      const email = req.user.role === "student" ? req.user.email : req.body.studentEmail;
      const item = await StudentFeePayment.create({ ...req.body, studentEmail: email });
      io.emit("student-fees:changed", { type: "created", item });
      res.status(201).json(item);
    } catch (err) { res.status(400).json({ error: err.message }); }
  });

  return router;
}