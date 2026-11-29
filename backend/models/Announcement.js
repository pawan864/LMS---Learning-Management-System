import mongoose from "mongoose";
const schema = new mongoose.Schema({
  title: { type: String, required: true },
  body: { type: String, required: true },
  audience: { type: String, required: true },
  channel: { type: String, required: true },
  priority: { type: String, enum: ["Normal", "High", "Urgent"], default: "Normal" },
  createdBy: { type: String },
}, { timestamps: true });
export default mongoose.model("Announcement", schema);