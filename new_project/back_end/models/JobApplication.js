import mongoose from 'mongoose';

const jobApplicationSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  job: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Job',
    required: true
  },
  coverLetter: {
    type: String,
    default: ''
  },
  resumePath: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ['submitted', 'reviewed', 'shortlisted', 'rejected', 'hired'],
    default: 'submitted'
  },
  appliedAt: {
    type: Date,
    default: Date.now
  }
}, { timestamps: true });

const JobApplication = mongoose.model('JobApplication', jobApplicationSchema);

export default JobApplication;