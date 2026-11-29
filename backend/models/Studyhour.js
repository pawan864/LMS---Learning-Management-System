import mongoose from "mongoose";
const schema = new mongoose.Schema({
  studentEmail: { type: String, required: true },
  day: { type: String, required: true },
  hrs: { type: Number, required: true },
}, { timestamps: true });
export default mongoose.model("StudyHour", schema);