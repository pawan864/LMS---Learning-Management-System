import mongoose from "mongoose";
const schema = new mongoose.Schema({
  month: { type: String, required: true, unique: true },
  students: { type: Number, required: true },
});
export default mongoose.model("EnrollmentRecord", schema);