import mongoose from "mongoose";

const facultySchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    uid: { type: String, required: true, unique: true }, // e.g. FAC0041
    subject: { type: String, required: true },
    batches: { type: Number, default: 0 },
    status: { type: String, enum: ["Active", "Inactive"], default: "Active" },
  },
  { timestamps: true }
);

export default mongoose.model("Faculty", facultySchema);