import mongoose from "mongoose";
const schema = new mongoose.Schema({
  name: { type: String, required: true },
  exam: { type: String, required: true },
  scheduledDate: { type: String, required: true },
  batches: { type: String, default: "" },
  registered: { type: Number, default: 0 },
  status: { type: String, enum: ["Scheduled", "Live", "Completed"], default: "Scheduled" },
}, { timestamps: true });
export default mongoose.model("Assessment", schema);