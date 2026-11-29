import mongoose from "mongoose";
const schema = new mongoose.Schema({
  title: { type: String, required: true },
  batch: { type: String, required: true },
  faculty: { type: String, required: true },
  dueDate: { type: String, required: true },
  submitted: { type: Number, default: 0 },
  total: { type: Number, default: 0 },
}, { timestamps: true });
export default mongoose.model("Assignment", schema);