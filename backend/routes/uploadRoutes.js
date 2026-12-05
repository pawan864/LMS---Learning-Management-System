import { Router } from "express";
import multer from "multer";
import path from "path";
import { requireAuth, requireRole } from "../middleware/auth.js";
import mongoose from "mongoose";

const storage = multer.diskStorage({
  destination: "uploads/",
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});
const upload = multer({ storage, limits: { fileSize: 50 * 1024 * 1024 } });

// Need a simple Content schema to save metadata
const contentSchema = new mongoose.Schema({
  title: String,
  subject: String,
  materialType: String,
  type: String,
  chapter: String,
  date: String,
  size: String,
  faculty: String,
  fileUrl: String,
}, { timestamps: true });

const Content = mongoose.models.Content || mongoose.model("Content", contentSchema);

export default function uploadRoutes(io) {
  const router = Router();
  
  // Expose the static files without authentication just for easy viewing
  router.use("/files", Router().get("/:filename", (req, res) => {
    res.sendFile(path.resolve(`uploads/${req.params.filename}`));
  }));

  router.use(requireAuth);

  router.get("/", requireRole("faculty", "admin", "student"), async (req, res) => {
    const items = await Content.find().sort({ createdAt: -1 });
    res.json(items.map(i => ({ ...i.toObject(), id: i._id.toString() })));
  });

  router.post("/", requireRole("faculty", "admin"), upload.single("file"), async (req, res) => {
    try {
      console.log("Upload body:", req.body, "file:", req.file);
      const item = await Content.create({
        ...req.body,
        faculty: req.user.email,
        fileUrl: req.file ? `/api/uploads/files/${req.file.filename}` : "",
      });
      io.emit("content:changed", { type: "created", item });
      res.status(201).json({ ...item.toObject(), id: item._id.toString() });
    } catch (err) {
      console.error("Upload error:", err);
      res.status(400).json({ error: err.message });
    }
  });

  router.delete("/:id", requireRole("faculty", "admin"), async (req, res) => {
    try {
      await Content.findByIdAndDelete(req.params.id);
      io.emit("content:changed", { type: "deleted", id: req.params.id });
      res.json({ success: true });
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  });

  return router;
}
