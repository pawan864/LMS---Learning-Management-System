import mongoose from "mongoose";
const schema = new mongoose.Schema({
  student: { type: String, required: true },
  uid: { type: String, required: true },
  batch: { type: String, required: true },
  amountDue: { type: Number, required: true },
  dueSince: { type: String, required: true },
  status: { type: String, enum: ["Overdue", "Waived", "Paid"], default: "Overdue" },
}, { timestamps: true });
export default mongoose.model("FeeRecord", schema);