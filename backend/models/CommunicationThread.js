import mongoose from "mongoose";
const schema = new mongoose.Schema({
  channel: { type: String, enum: ["In-App", "Email", "WhatsApp"], required: true },
  from: { type: String, required: true },
  subject: { type: String, required: true },
  status: { type: String, enum: ["Open", "Closed"], default: "Open" },
}, { timestamps: true });
export default mongoose.model("CommunicationThread", schema);