import { Router } from "express";
import Test from "../models/Test.js";
import TestResult from "../models/Testresult.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

export default function testRoutes(io) {
  const router = Router();
  router.use(requireAuth);

  router.get("/", requireRole("student", "faculty", "admin"), async (req, res) => {
    res.json(await Test.find().sort({ createdAt: -1 }));
  });
  router.post("/", requireRole("faculty", "admin"), async (req, res) => {
    try {
      const item = await Test.create(req.body);
      io.emit("tests:changed", { type: "created", item });
      res.status(201).json(item);
    } catch (err) { res.status(400).json({ error: err.message }); }
  });

  router.get("/results", requireRole("student"), async (req, res) => {
    res.json(await TestResult.find({ studentEmail: req.user.email }).sort({ createdAt: -1 }));
  });
  router.post("/results", requireRole("faculty", "admin"), async (req, res) => {
    try {
      const item = await TestResult.create(req.body);
      io.emit("test-results:changed", { type: "created", item });
      res.status(201).json(item);
    } catch (err) { res.status(400).json({ error: err.message }); }
  });

  return router;
}