import mongoose from "mongoose";
const schema = new mongoose.Schema({
  name: { type: String, required: true },
  exam: { type: String, required: true },
  students: { type: Number, default: 0 },
  capacity: { type: Number, required: true },
  faculty: { type: String, default: "" },
  started: { type: String, default: "" },
  status: { type: String, enum: ["Active", "Inactive"], default: "Active" },
}, { timestamps: true });
export default mongoose.model("Batch", schema);