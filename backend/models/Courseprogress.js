import mongoose from "mongoose";
const schema = new mongoose.Schema({
  studentEmail: { type: String, required: true },
  subject: { type: String, required: true },
  faculty: { type: String, default: "" },
  chapters: { type: Number, default: 0 },
  done: { type: Number, default: 0 },
  attendancePct: { type: Number, default: 0 },
  nextTopic: { type: String, default: "" },
  nextClass: { type: String, default: "" },
  color: { type: String, default: "#1D4ED8" },
  bg: { type: String, default: "#EFF6FF" },
}, { timestamps: true });
export default mongoose.model("CourseProgress", schema);