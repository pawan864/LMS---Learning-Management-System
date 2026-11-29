import mongoose from "mongoose";
const schema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  status: { type: String, enum: ["Operational", "Degraded", "Down"], default: "Operational" },
  uptime: { type: String, default: "100%" },
});
export default mongoose.model("ServiceHealth", schema);