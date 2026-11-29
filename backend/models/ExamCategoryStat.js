import mongoose from "mongoose";
const schema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  value: { type: Number, required: true },
  color: { type: String, required: true },
});
export default mongoose.model("ExamCategoryStat", schema);