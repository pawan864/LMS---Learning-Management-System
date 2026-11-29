import mongoose from "mongoose";
const schema = new mongoose.Schema({
  batch: { type: String, required: true },
  subject: { type: String, required: true },
  faculty: { type: String, required: true },
  day: { type: String, required: true },
  time: { type: String, required: true },
  room: { type: String, default: "" },
}, { timestamps: true });
export default mongoose.model("ClassSlot", schema);