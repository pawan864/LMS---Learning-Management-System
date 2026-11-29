import mongoose from "mongoose";
const schema = new mongoose.Schema({
  name: { type: String, required: true },
  size: { type: String, default: "" },
  status: { type: String, enum: ["Success", "Failed"], default: "Success" },
}, { timestamps: true });
export default mongoose.model("Backup", schema);