import mongoose from "mongoose";
const schema = new mongoose.Schema({
  title: { type: String, required: true },
  type: { type: String, enum: ["Video", "PDF"], required: true },
  subject: { type: String, required: true },
  faculty: { type: String, required: true },
  size: { type: String, default: "" },
}, { timestamps: true });
export default mongoose.model("ContentFile", schema);