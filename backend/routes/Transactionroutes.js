import { Router } from "express";
import Transaction from "../models/Transaction.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

export default function transactionRoutes(io) {
  const router = Router();
  router.use(requireAuth);
  router.get("/", requireRole("admin"), async (req, res) => {
    res.json(await Transaction.find().sort({ createdAt: -1 }));
  });
  router.post("/", requireRole("admin", "student"), async (req, res) => {
    try {
      const item = await Transaction.create(req.body);
      io.emit("transactions:changed", { type: "created", item });
      res.status(201).json(item);
    } catch (err) { res.status(400).json({ error: err.message }); }
  });
  return router;
}