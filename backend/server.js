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
import courseRoutes from "./routes/Courseroutes.js";
import dashboardRoutes from "./routes/Dashboardroutes.js";
import enrollmentRoutes from "./routes/Enrollmentroutes.js";
import eventRoutes from "./routes/Eventroutes.js";
import examResultRoutes from "./routes/Examresultroutes.js";
import surveyRoutes from "./routes/Surveyroutes.js";
import feeRoutes from "./routes/Feeroutes.js";
import grievanceRoutes from "./routes/Grievanceroutes.js";
import libraryRoutes from "./routes/Libraryroutes.js";
import liveSessionRoutes from "./routes/Livesessionroutes.js";
import transactionRoutes from "./routes/Transactionroutes.js";
import portalSettingRoutes from "./routes/Portalsettingroutes.js";
import recruitmentRoutes from "./routes/Recruitmentroutes.js";
import reportRoutes from "./routes/Reportroutes.js";
import appSettingRoutes from "./routes/Appsettingroutes.js";
import systemAdminRoutes from "./routes/Systemadminroutes.js";
import timetableRoutes from "./routes/Timetableroutes.js";

import doubtRoutes from "./routes/Doubtroutes.js";
import studentAssignmentRoutes from "./routes/Studentassignmentroutes.js";
import courseProgressRoutes from "./routes/Courseprogressroutes.js";
import studentFeeRoutes from "./routes/Studentfeeroutes.js";
import videoRoutes from "./routes/Videoroutes.js";
import testRoutes from "./routes/Testroutes.js";
import messageRoutes from "./routes/Messageroutes.js";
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
server.requestTimeout = 15 * 60 * 1000;
server.headersTimeout = 60 * 1000;
server.listen(PORT, () => console.log(`[server] running on http://localhost:${PORT}`));