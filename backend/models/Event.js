import mongoose from "mongoose";
const schema = new mongoose.Schema({
  name: { type: String, required: true },
  type: { type: String, required: true },
  date: { type: String, required: true },
  mode: { type: String, enum: ["Online", "On-Campus"], required: true },
  registered: { type: Number, default: 0 },
}, { timestamps: true });
export default mongoose.model("Event", schema);