import { Router } from "express";
import Book from "../models/Book.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

export default function libraryRoutes(io) {
  const router = Router();
  router.use(requireAuth);
  router.get("/", requireRole("admin", "faculty", "student"), async (req, res) => {
    res.json(await Book.find().sort({ createdAt: -1 }));
  });
  router.post("/", requireRole("admin"), async (req, res) => {
    try {
      const item = await Book.create(req.body);
      io.emit("books:changed", { type: "created", item });
      res.status(201).json(item);
    } catch (err) { res.status(400).json({ error: err.message }); }
  });
  router.put("/:id", requireRole("admin"), async (req, res) => {
    try {
      const item = await Book.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
      if (!item) return res.status(404).json({ error: "Not found" });
      io.emit("books:changed", { type: "updated", item });
      res.json(item);
    } catch (err) { res.status(400).json({ error: err.message }); }
  });
  return router;
}