import mongoose from "mongoose";
const schema = new mongoose.Schema({
  subject: { type: String, required: true },
  batch: { type: String, required: true },
  faculty: { type: String, required: true },
  time: { type: String, required: true },
  status: { type: String, enum: ["Scheduled", "Live", "Ended"], default: "Scheduled" },
  attendees: { type: Number, default: 0 },
}, { timestamps: true });
export default mongoose.model("LiveSession", schema);