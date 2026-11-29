import mongoose from "mongoose";
const schema = new mongoose.Schema({
  title: { type: String, required: true },
  pattern: { type: String, required: true },
  questionsCount: { type: Number, default: 0 },
  minutes: { type: Number, required: true },
  marks: { type: Number, required: true },
  startDate: String,
  startTime: String,
  questions: mongoose.Schema.Types.Mixed,
  rules: mongoose.Schema.Types.Mixed,
}, { timestamps: true });
export default mongoose.model("Test", schema);