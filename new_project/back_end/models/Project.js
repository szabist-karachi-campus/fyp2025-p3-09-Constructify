import mongoose from 'mongoose';

const projectSchema = new mongoose.Schema({
    name: { type: String, required: true },
    description: { type: String },
    image: { type: String, default: null },
    address: { type: String },
    type: { type: String },
    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Company'
    },
    postedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Company'
    },
    progress: { type: Number, default: 0 },
    laborCount: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
    completionStatus: { 
      type: String, 
      enum: ['not_started', 'in_progress', 'completed'],
      default: 'not_started'
    },
    approvalStatus: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'approved'
    },
    ownershipStatus: {
      type: String,
      enum: ['owned', 'on_sell'],
      default: 'owned'
    },
    startDate: { type: Date },
    estimatedCompletionDate: { type: Date },
    notes: { type: String },
    estimatedCost: { type: Number, default: 0 },
    activeJobs: { type: Number, default: 0 },
    materialNeeds: { type: Number, default: 0 },
    latitude: { type: Number },
    longitude: { type: Number },
    budget: { type: Number },
    ownership: { type: String },
}, { timestamps: true });

const Project = mongoose.model('Project', projectSchema);

export default Project;