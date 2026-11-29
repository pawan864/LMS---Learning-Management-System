import mongoose from "mongoose";
const schema = new mongoose.Schema({
  role: { type: String, required: true },
  dept: { type: String, required: true },
  status: { type: String, enum: ["Open", "Closed"], default: "Open" },
}, { timestamps: true });
export default mongoose.model("JobOpening", schema);