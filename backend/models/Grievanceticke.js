import mongoose from "mongoose";
const schema = new mongoose.Schema({
  raisedBy: { type: String, required: true },
  category: { type: String, required: true },
  subject: { type: String, required: true },
  status: { type: String, enum: ["Open", "In Progress", "Escalated", "Resolved"], default: "Open" },
}, { timestamps: true });
export default mongoose.model("GrievanceTicket", schema);