import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ["admin", "faculty", "student"], required: true },
    // Human-friendly unique 5-digit ID shown in the UI (e.g. "48213").
    // Kept separate from Mongo's internal _id, which should never be
    // displayed to users.
    displayId: { type: String, required: true, unique: true },
    // Student & Faculty specific fields
    contact: { type: String, default: "" },
    guardian: { type: String, default: "" },
    batch: { type: String, default: "" },
    subject: { type: String, default: "Unassigned" },
    assignedBatches: { type: [String], default: [] },
    batchesCount: { type: Number, default: 0 },
    qualification: { type: String, default: "" },
    experience: { type: String, default: "" },
    notes: { type: String, default: "" },
    mustChangePassword: { type: Boolean, default: false },
    feeStatus: { type: String, enum: ["Paid", "Partial", "Pending"], default: "Pending" },
    status: { type: String, enum: ["Active", "Inactive"], default: "Active" },
    blockType: { type: String, enum: ["None", "Dashboard", "Attendance"], default: "None" },
    blockReason: { type: String, default: "" },
    blockUntil: { type: Date, default: null },
    profileRef: { type: mongoose.Schema.Types.ObjectId, refPath: "profileModel" },
    profileModel: { type: String, enum: ["Student", "Faculty"] },
  },
  { timestamps: true }
);

export default mongoose.model("User", userSchema);