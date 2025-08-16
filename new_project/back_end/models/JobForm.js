// models/JobForm.js
import mongoose from 'mongoose';

const JobFormSchema = new mongoose.Schema({
  fullName: { type: String, required: true },
  email: { type: String, required: true },
  phoneNumber: { type: String, required: true },
  experienceLevel: { type: String, required: true },
  coverLetter: { type: String },
  cvFilePath: { type: String, required: true },
  appliedAt: { type: Date, default: Date.now },
});

const JobForm = mongoose.model('JobForm', JobFormSchema);
export default JobForm;
