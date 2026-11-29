import mongoose from "mongoose";
const schema = new mongoose.Schema({
  title: { type: String, required: true },
  faculty: { type: String, required: true },
  category: { type: String, required: true },
  status: { type: String, enum: ["Pending Review", "Approved", "Flagged"], default: "Pending Review" },
}, { timestamps: true });
export default mongoose.model("ContentSubmission", schema);