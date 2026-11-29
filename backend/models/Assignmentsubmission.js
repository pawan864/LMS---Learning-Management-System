import mongoose from "mongoose";
const schema = new mongoose.Schema({
  studentEmail: { type: String, required: true },
  assignmentId: { type: mongoose.Schema.Types.ObjectId, ref: "Assignment", required: true },
  fileName: { type: String, default: "" },
  marks: { type: Number, default: null },
  total: { type: Number, default: null },
  feedback: { type: String, default: "" },
  status: { type: String, enum: ["Submitted", "Graded"], default: "Submitted" },
}, { timestamps: true });
export default mongoose.model("AssignmentSubmission", schema);