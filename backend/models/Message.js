import mongoose from "mongoose";
const schema = new mongoose.Schema({
  toEmail: { type: String, required: true },
  subject: { type: String, required: true },
  from: { type: String, required: true },
  unread: { type: Boolean, default: true },
}, { timestamps: true });
export default mongoose.model("Message", schema);