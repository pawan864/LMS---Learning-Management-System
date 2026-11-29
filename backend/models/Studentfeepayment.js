import mongoose from "mongoose";
const schema = new mongoose.Schema({
  studentEmail: { type: String, required: true },
  description: { type: String, required: true },
  amount: { type: Number, required: true },
  mode: { type: String, default: "—" },
  status: { type: String, enum: ["PAID", "DUE"], default: "DUE" },
}, { timestamps: true });
export default mongoose.model("StudentFeePayment", schema);