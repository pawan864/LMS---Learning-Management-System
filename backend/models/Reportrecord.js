import mongoose from "mongoose";
const schema = new mongoose.Schema({
  name: { type: String, required: true },
  type: { type: String, required: true },
  scope: { type: String, required: true },
  range: { type: String, required: true },
  size: { type: String, default: "" },
}, { timestamps: true });
export default mongoose.model("ReportRecord", schema);