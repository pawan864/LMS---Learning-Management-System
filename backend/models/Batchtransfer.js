import mongoose from "mongoose";
const schema = new mongoose.Schema({
  name: { type: String, required: true },
  from: { type: String, required: true },
  to: { type: String, required: true },
  reason: { type: String, default: "" },
  status: { type: String, enum: ["Pending", "Approved", "Denied"], default: "Pending" },
}, { timestamps: true });
export default mongoose.model("BatchTransfer", schema);