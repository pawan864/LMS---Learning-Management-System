import mongoose from "mongoose";
const schema = new mongoose.Schema({
  key: { type: String, required: true, unique: true },
  value: { type: mongoose.Schema.Types.Mixed, required: true },
  category: { type: String, enum: ["domain", "toggle", "role", "homepage"], required: true },
});
export default mongoose.model("PortalSetting", schema);