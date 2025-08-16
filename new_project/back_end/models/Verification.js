import mongoose from 'mongoose';

const verificationSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true },
    code: { type: String, required: true },
    account: { type: String, required: true },
    createdAt: { type: Date, default: Date.now, expires: 3600 }
  },
  { timestamps: true }
);

const Verification = mongoose.model('Verification', verificationSchema);
export default Verification;
