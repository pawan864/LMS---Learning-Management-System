import mongoose from "mongoose";
const schema = new mongoose.Schema({
  student: { type: String, required: true },
  plan: { type: String, required: true },
  amount: { type: String, required: true },
  method: { type: String, required: true },
  status: { type: String, enum: ["Success", "Failed", "Refunded"], default: "Success" },
}, { timestamps: true });
export default mongoose.model("Transaction", schema);