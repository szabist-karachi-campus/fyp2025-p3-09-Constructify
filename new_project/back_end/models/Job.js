import mongoose from 'mongoose';

const jobSchema = new mongoose.Schema(
  {
    name: { 
      type: String, 
      required: true, 
      trim: true 
    },
    company: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: 'Company', 
      required: true 
    },
    project: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: 'Project', 
      required: true 
    },
    description: { 
      type: String, 
      required: true 
    },
    requirements: {
      type: [String], 
      required: true 
    },
    location: { 
      type: String, 
      required: true 
    },
    jobType: { 
      type: String, 
      enum: ["full-time", "part-time", "contract", "internship", "remote"],
      required: true 
    },
    salary: {
      amount: { type: Number },
      currency: { type: String, default: "PKR" },
      isNegotiable: { type: Boolean, default: false }
    },
    category: { 
      type: String, 
      required: true 
    },
    skillsRequired: { 
      type: [String], 
      default: [] 
    },
    status: { 
      type: String, 
      enum: ["draft", "published", "closed"], 
      default: "draft" 
    },
    deadline: { 
      type: Date 
    },
    applicationsCount: {
      type: Number,
      default: 0
    }
  },
  {
    timestamps: true
  }
);

const Job = mongoose.model('Job', jobSchema);

export default Job;