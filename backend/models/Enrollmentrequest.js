import mongoose from "mongoose";
const schema = new mongoose.Schema({
  name: { type: String, required: true },
  exam: { type: String, required: true },
  batch: { type: String, required: true },
  status: { type: String, enum: ["Pending", "Approved", "Rejected"], default: "Pending" },
}, { timestamps: true });
export default mongoose.model("EnrollmentRequest", schema);