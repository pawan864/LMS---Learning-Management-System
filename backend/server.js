import dns from "dns";
dns.setServers(["8.8.8.8", "8.8.4.4"]);
dns.setDefaultResultOrder("ipv4first");

import "dotenv/config";
import express from "express";
import cors from "cors";
import http from "http";
import { Server } from "socket.io";
import { connectDB } from "./db.js";
import authRoutes from "./routes/authRoutes.js";
import studentRoutes from "./routes/studentRoutes.js";
import facultyRoutes from "./routes/facultyRoutes.js";
import announcementRoutes from "./routes/announcementRoutes.js";
import assessmentRoutes from "./routes/assessmentRoutes.js";
import assignmentRoutes from "./routes/assignmentRoutes.js";
import attendanceRoutes from "./routes/attendanceRoutes.js";
import auditLogRoutes from "./routes/auditLogRoutes.js";
import batchRoutes from "./routes/batchRoutes.js";
import certificateRoutes from "./routes/certificateRoutes.js";
import communicationRoutes from "./routes/communicationRoutes.js";
import contentRoutes from "./routes/contentRoutes.js";
import contentManagementRoutes from "./routes/contentManagementRoutes.js";
import analyticsRoutes from "./routes/analyticsRoutes.js";
import courseRoutes from "./routes/courseRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import enrollmentRoutes from "./routes/enrollmentRoutes.js";
import eventRoutes from "./routes/eventRoutes.js";
import examResultRoutes from "./routes/examResultRoutes.js";
import surveyRoutes from "./routes/surveyRoutes.js";
import feeRoutes from "./routes/feeRoutes.js";
import grievanceRoutes from "./routes/grievanceRoutes.js";
import libraryRoutes from "./routes/libraryRoutes.js";
import liveSessionRoutes from "./routes/liveSessionRoutes.js";
import transactionRoutes from "./routes/transactionRoutes.js";
import portalSettingRoutes from "./routes/portalSettingRoutes.js";
import recruitmentRoutes from "./routes/recruitmentRoutes.js";
import reportRoutes from "./routes/reportRoutes.js";
import appSettingRoutes from "./routes/appSettingRoutes.js";
import systemAdminRoutes from "./routes/systemAdminRoutes.js";
import timetableRoutes from "./routes/timetableRoutes.js";

import doubtRoutes from "./routes/doubtRoutes.js";
import studentAssignmentRoutes from "./routes/studentAssignmentRoutes.js";
import courseProgressRoutes from "./routes/courseProgressRoutes.js";
import studentFeeRoutes from "./routes/studentFeeRoutes.js";
import videoRoutes from "./routes/videoRoutes.js";
import testRoutes from "./routes/testRoutes.js";
import messageRoutes from "./routes/messageRoutes.js";
import uploadRoutes from "./routes/uploadRoutes.js";

await connectDB();

const app = express();
const server = http.createServer(app);

const allowedOrigins = (process.env.CLIENT_ORIGINS || "").split(",").map((s) => s.trim());

const io = new Server(server, {
  cors: { origin: allowedOrigins, credentials: true },
});

app.use(cors({ origin: allowedOrigins, credentials: true }));
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/students", studentRoutes(io));
app.use("/api/faculty", facultyRoutes(io));
app.use("/api/announcements", announcementRoutes(io));
app.use("/api/assessments", assessmentRoutes(io));
app.use("/api/assignments", assignmentRoutes(io));
app.use("/api/attendance", attendanceRoutes(io));
app.use("/api/audit-log", auditLogRoutes());
app.use("/api/batches", batchRoutes(io));
app.use("/api/certificates", certificateRoutes(io));
app.use("/api/communication", communicationRoutes(io));
app.use("/api/content", contentRoutes(io));
app.use("/api/content-review", contentManagementRoutes(io));
app.use("/api/analytics", analyticsRoutes);
app.use("/api/courses", courseRoutes(io));
app.use("/api/uploads", uploadRoutes(io));
app.use("/api/dashboard", dashboardRoutes(io));
app.use("/api/enrollment", enrollmentRoutes(io));
app.use("/api/events", eventRoutes(io));
app.use("/api/exam-results", examResultRoutes(io));
app.use("/api/surveys", surveyRoutes(io));
app.use("/api/fees", feeRoutes(io));
app.use("/api/grievances", grievanceRoutes(io));
app.use("/api/library", libraryRoutes(io));
app.use("/api/live-sessions", liveSessionRoutes(io));
app.use("/api/transactions", transactionRoutes(io));
app.use("/api/portal-settings", portalSettingRoutes);
app.use("/api/recruitment", recruitmentRoutes(io));
app.use("/api/reports", reportRoutes(io));
app.use("/api/app-settings", appSettingRoutes);
app.use("/api/system-admin", systemAdminRoutes(io));
app.use("/api/timetable", timetableRoutes(io));

app.use("/api/doubts", doubtRoutes(io));
app.use("/api/student-assignments", studentAssignmentRoutes(io));
app.use("/api/course-progress", courseProgressRoutes(io));
app.use("/api/student-fees", studentFeeRoutes(io));
app.use("/api/videos", videoRoutes(io));
app.use("/api/tests", testRoutes(io));
app.use("/api/messages", messageRoutes(io));

io.on("connection", (socket) => {
  console.log("[socket] client connected:", socket.id);
  socket.on("disconnect", () => console.log("[socket] client disconnected:", socket.id));
});

app.get("/api/health", (req, res) => res.json({ ok: true }));

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`[server] running on http://localhost:${PORT}`));