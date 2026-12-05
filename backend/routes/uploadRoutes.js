import { Router } from "express";
import multer from "multer";
import path from "path";
import os from "os";
import fs from "fs";
import mongoose from "mongoose";
import { requireAuth, requireRole } from "../middleware/auth.js";

const MAX_UPLOAD_BYTES = 500 * 1024 * 1024; // 500 MB
const TMP_UPLOAD_DIR = path.join(os.tmpdir(), "gcw_uploads");
fs.mkdirSync(TMP_UPLOAD_DIR, { recursive: true });

const storage = multer.diskStorage({
  destination: TMP_UPLOAD_DIR,
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${Math.round(Math.random() * 1e6)}${path.extname(file.originalname)}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: MAX_UPLOAD_BYTES },
});

const contentSchema = new mongoose.Schema(
  {
    title: String,
    subject: String,
    materialType: String,
    type: String,
    chapter: String,
    date: String,
    size: String,
    faculty: String,
    fileUrl: String,
    gridfsId: mongoose.Schema.Types.ObjectId,
    mimeType: String,
    originalName: String,
    storageType: { type: String, default: "mongodb-gridfs" },
  },
  { timestamps: true }
);

const Content = mongoose.models.Content || mongoose.model("Content", contentSchema);

function getBucket() {
  if (!mongoose.connection?.db) {
    throw new Error("MongoDB database connection is not ready yet");
  }
  return new mongoose.mongo.GridFSBucket(mongoose.connection.db, { bucketName: "uploads" });
}

function handleSingleUpload(req, res, next) {
  upload.single("file")(req, res, (err) => {
    if (!err) return next();
    if (err.code === "LIMIT_FILE_SIZE") {
      return res.status(413).json({ error: "File exceeds the 500 MB upload limit." });
    }
    return res.status(400).json({ error: err.message || "File upload failed" });
  });
}

export default function uploadRoutes(io) {
  const router = Router();

  // Stream uploaded file from MongoDB GridFS (supports HTTP Range requests for MP4 streaming)
  router.get("/files/:id", async (req, res) => {
    try {
      const id = req.params.id;
      if (mongoose.Types.ObjectId.isValid(id)) {
        const bucket = getBucket();
        const objectId = new mongoose.Types.ObjectId(id);
        const files = await bucket.find({ _id: objectId }).toArray();
        if (!files || files.length === 0) {
          return res.status(404).json({ error: "File not found in database" });
        }

        const fileDoc = files[0];
        const totalSize = fileDoc.length;
        const contentType = fileDoc.contentType || "application/octet-stream";
        const range = req.headers.range;

        res.setHeader("Accept-Ranges", "bytes");
        res.setHeader("Content-Type", contentType);
        res.setHeader(
          "Content-Disposition",
          `inline; filename="${encodeURIComponent(fileDoc.filename || "material")}"`
        );

        if (range) {
          const match = range.match(/bytes=(\d*)-(\d*)/);
          if (match) {
            const start = match[1] ? parseInt(match[1], 10) : 0;
            const end = match[2] ? Math.min(parseInt(match[2], 10), totalSize - 1) : totalSize - 1;
            if (start >= totalSize || start > end) {
              res.setHeader("Content-Range", `bytes */${totalSize}`);
              return res.status(416).end();
            }
            const chunkSize = end - start + 1;
            res.status(206);
            res.setHeader("Content-Range", `bytes ${start}-${end}/${totalSize}`);
            res.setHeader("Content-Length", String(chunkSize));
            const stream = bucket.openDownloadStream(objectId, { start, end: end + 1 });
            stream.on("error", () => {
              if (!res.headersSent) res.status(500).end();
            });
            return stream.pipe(res);
          }
        }

        res.setHeader("Content-Length", String(totalSize));
        const stream = bucket.openDownloadStream(objectId);
        stream.on("error", () => {
          if (!res.headersSent) res.status(500).end();
        });
        return stream.pipe(res);
      }

      // Legacy disk fallback for older entries uploaded before GridFS
      const diskPath = path.resolve("uploads", path.basename(id));
      if (!fs.existsSync(diskPath)) {
        return res.status(404).json({ error: "File not found" });
      }
      return res.sendFile(diskPath);
    } catch (err) {
      console.error("File stream error:", err);
      if (!res.headersSent) res.status(500).json({ error: err.message });
    }
  });

  router.use(requireAuth);

  router.get("/", requireRole("faculty", "admin", "student"), async (req, res) => {
    const items = await Content.find().sort({ createdAt: -1 });
    res.json(items.map((i) => ({ ...i.toObject(), id: i._id.toString() })));
  });

  router.post("/", requireRole("faculty", "admin"), handleSingleUpload, async (req, res) => {
    const tempPath = req.file?.path;
    try {
      let gridfsId = undefined;
      let fileUrl = typeof req.body.fileUrl === "string" ? req.body.fileUrl.trim() : "";

      if (req.file) {
        const bucket = getBucket();
        const uploadStream = bucket.openUploadStream(req.file.originalname, {
          contentType: req.file.mimetype || "application/octet-stream",
          metadata: {
            faculty: req.user.email,
            subject: req.body.subject || "",
            materialType: req.body.materialType || "",
            chapter: req.body.chapter || "",
          },
        });

        await new Promise((resolve, reject) => {
          const readStream = fs.createReadStream(req.file.path);
          readStream.on("error", reject);
          uploadStream.on("error", reject);
          uploadStream.on("finish", resolve);
          readStream.pipe(uploadStream);
        });

        gridfsId = uploadStream.id;
        fileUrl = `/api/uploads/files/${uploadStream.id.toString()}`;
      }

      const item = await Content.create({
        ...req.body,
        faculty: req.user.email,
        fileUrl,
        gridfsId,
        mimeType: req.file?.mimetype || "",
        originalName: req.file?.originalname || "",
        storageType: gridfsId ? "mongodb-gridfs" : fileUrl ? "external-link" : "metadata-only",
      });

      io.emit("content:changed", { type: "created", item });
      res.status(201).json({ ...item.toObject(), id: item._id.toString() });
    } catch (err) {
      console.error("Upload error:", err);
      res.status(400).json({ error: err.message || "Failed to store file in database" });
    } finally {
      if (tempPath) {
        fs.unlink(tempPath, () => {});
      }
    }
  });

  router.delete("/:id", requireRole("faculty", "admin"), async (req, res) => {
    try {
      const existing = await Content.findByIdAndDelete(req.params.id);
      if (existing?.gridfsId) {
        try {
          const bucket = getBucket();
          await bucket.delete(new mongoose.Types.ObjectId(existing.gridfsId));
        } catch (gridErr) {
          console.warn("GridFS cleanup warning:", gridErr.message);
        }
      }
      io.emit("content:changed", { type: "deleted", id: req.params.id });
      res.json({ success: true });
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  });

  return router;
}
