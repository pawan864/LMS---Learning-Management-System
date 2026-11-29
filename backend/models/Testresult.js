import mongoose from "mongoose";
const schema = new mongoose.Schema({
  studentEmail: { type: String, required: true },
  testTitle: { type: String, required: true },
  score: { type: Number, required: true },
  total: { type: Number, required: true },
  rank: { type: Number, default: null },
  percentile: { type: Number, default: null },
  subjectScores: {
    phy: { type: Number, default: null }, phyAvg: { type: Number, default: null },
    chem: { type: Number, default: null }, chemAvg: { type: Number, default: null },
    math: { type: Number, default: null }, mathAvg: { type: Number, default: null },
  },
}, { timestamps: true });
export default mongoose.model("TestResult", schema);