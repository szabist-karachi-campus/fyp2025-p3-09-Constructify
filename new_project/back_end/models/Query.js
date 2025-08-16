import mongoose from 'mongoose';

const querySchema = new mongoose.Schema(
  {
    name: { 
      type: String, 
      required: true, 
      trim: true 
    },
    email: { 
      type: String, 
      required: true,
      trim: true,
      lowercase: true,
      unique: false,
    },
    message: { 
      type: String, 
      required: true,
      trim: true
    },
    responded: { 
      type: Boolean, 
      required: true,
      default: false
    },
  },
  {
    timestamps: true
  }
);

const Query = mongoose.model('Query', querySchema);

export default Query;