import mongoose from "mongoose";

const studentSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    uid: { type: String, required: true, unique: true }, // e.g. 22GCW7841
    batch: { type: String, required: true }, // e.g. JEE-A
    email: { type: String, required: true, lowercase: true },
    status: { type: String, enum: ["Active", "Inactive"], default: "Active" },
    fee: { type: String, enum: ["Paid", "Partial", "Pending"], default: "Pending" },
  },
  { timestamps: true }
);

export default mongoose.model("Student", studentSchema);