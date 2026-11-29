import mongoose from "mongoose";
const schema = new mongoose.Schema({
  studentEmail: { type: String, required: true },
  studentName: { type: String, required: true },
  subject: { type: String, required: true },
  question: { type: String, required: true },
  reply: { type: String, default: null },
  repliedBy: { type: String, default: null },
  status: { type: String, enum: ["pending", "answered"], default: "pending" },
}, { timestamps: true });
export default mongoose.model("Doubt", schema);