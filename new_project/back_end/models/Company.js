import mongoose from 'mongoose';

const companySchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    phone: { type: String, required: true, unique: true },
    description: { type: String },
    password: { type: String, required: true },
    image: { type: String, default: null },
    address: { type: String, default: null },
    website: { type: String, default: null },
    establishedYear: { type: String, default: null },
    status: { 
      type: String, 
      enum: ['pending', 'approved', 'rejected'], 
      default: 'pending' 
    },
    verified: {
      type: Boolean,
      required: true,
      default: false,
    },
    package: {
      type: String,
      enum: ['free', 'starter', 'enterprise'],
      default: 'free'
    }
  },
  {
    timestamps: true,
  }
);

const Company = mongoose.model('Company', companySchema);

export default Company;