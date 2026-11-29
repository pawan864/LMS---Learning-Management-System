import mongoose from "mongoose";
const schema = new mongoose.Schema({
  title: { type: String, required: true },
  audience: { type: String, required: true },
  responses: { type: Number, default: 0 },
  avgRating: { type: Number, default: 0 },
  status: { type: String, enum: ["Active", "Closed"], default: "Active" },
}, { timestamps: true });
export default mongoose.model("Survey", schema);