import mongoose from "mongoose";
const schema = new mongoose.Schema({
  title: { type: String, required: true },
  category: { type: String, required: true },
  copies: { type: Number, required: true },
  issued: { type: Number, default: 0 },
}, { timestamps: true });
export default mongoose.model("Book", schema);