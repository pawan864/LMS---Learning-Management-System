import mongoose from "mongoose";
const schema = new mongoose.Schema({
  admin: { type: String, required: true },
  action: { type: String, required: true },
  target: { type: String, required: true },
  module: { type: String, required: true },
}, { timestamps: true });
export default mongoose.model("AuditLog", schema);