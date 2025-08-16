import mongoose from 'mongoose';

const forgetPasswordSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
  },
  token: {
    type: String,
    required: true,
    unique: true,
  },
  role: {
    type: String,
    required: true,
  },
  expiresAt: {
    type: Date,
    default: Date.now,
    index: { expires: '1h' },
  },
}, {
  timestamps: true
});

const ForgetPassword = mongoose.model('ForgetPassword', forgetPasswordSchema);

export default ForgetPassword;