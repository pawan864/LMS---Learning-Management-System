import mongoose from "mongoose";
const schema = new mongoose.Schema({
  subject: { type: String, required: true },
  title: { type: String, required: true },
  chapter: { type: String, default: "" },
  duration: { type: String, default: "" },
  views: { type: Number, default: 0 },
}, { timestamps: true });
export default mongoose.model("RecordedVideo", schema);