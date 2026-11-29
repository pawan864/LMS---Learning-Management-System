import mongoose from "mongoose";
const schema = new mongoose.Schema({
  student: { type: String, required: true },
  course: { type: String, required: true },
  type: { type: String, enum: ["Course Completion", "Merit Certificate"], default: "Course Completion" },
  status: { type: String, enum: ["Pending", "Issued"], default: "Pending" },
}, { timestamps: true });
export default mongoose.model("Certificate", schema);