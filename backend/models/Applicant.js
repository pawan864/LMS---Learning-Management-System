import mongoose from "mongoose";
const schema = new mongoose.Schema({
  name: { type: String, required: true },
  role: { type: String, required: true },
  exp: { type: String, default: "" },
  status: { type: String, enum: ["Applied", "Shortlisted", "Interview", "Offer", "Rejected"], default: "Applied" },
}, { timestamps: true });
export default mongoose.model("Applicant", schema);