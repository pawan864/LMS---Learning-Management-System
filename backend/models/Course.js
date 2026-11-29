import mongoose from "mongoose";
const schema = new mongoose.Schema({
  name: { type: String, required: true },
  exam: { type: String, required: true },
  modules: { type: Number, default: 0 },
  students: { type: Number, default: 0 },
  price: { type: String, required: true },
  status: { type: String, enum: ["Draft", "Published"], default: "Draft" },
}, { timestamps: true });
export default mongoose.model("Course", schema);