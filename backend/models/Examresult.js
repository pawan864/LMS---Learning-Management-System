import mongoose from "mongoose";
const schema = new mongoose.Schema({
  exam: { type: String, required: true },
  batch: { type: String, required: true },
  topScore: { type: String, default: "" },
  avgScore: { type: String, default: "" },
  passRate: { type: String, default: "" },
  publishStatus: { type: String, enum: ["Pending Review", "Published"], default: "Pending Review" },
}, { timestamps: true });
export default mongoose.model("ExamResult", schema);