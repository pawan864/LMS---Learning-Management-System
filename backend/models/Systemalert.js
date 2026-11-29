import mongoose from "mongoose";
const schema = new mongoose.Schema({
  message: { type: String, required: true },
  type: { type: String, enum: ["error", "warn", "info"], default: "info" },
  resolved: { type: Boolean, default: false },
}, { timestamps: true });
export default mongoose.model("SystemAlert", schema);