import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    name: { 
      type: String, 
      required: true 
    },
    image: {
      type: String,
      default: null
    },
    email: { 
      type: String, 
      required: true, 
      unique: true 
    },
    phone: { 
      type: String, 
      required: true, 
      unique: true 
    },
    password: { 
      type: String, 
      required: true 
    },
    companyId: { 
      type: String, 
      required: false, 
      default: null 
    },
    verified: {
      type: Boolean,
      required: true,
      default: false,
    }

    // resetPasswordToken: { 
    //   type: String, 
    //   default: "" 
    // },
    // resetPasswordExpire: { 
    //   type: Date, 
    //   default: null 
    // },
  },
  {
    timestamps: true,
  }
);

const User = mongoose.model('User', userSchema);

export default User;