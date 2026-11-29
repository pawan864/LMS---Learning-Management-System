import mongoose from "mongoose";
const schema = new mongoose.Schema({
  batch: { type: String, required: true },
  session: { type: String, required: true },
  date: { type: String, required: true }, // YYYY-MM-DD
  present: { type: Number, default: 0 },
  total: { type: Number, default: 0 },
}, { timestamps: true });
export default mongoose.model("Attendance", schema);