import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import Company from '../models/Company.js';
import Admin from '../models/Admin.js';
import ForgetPassword from '../models/ForgetPassword.js';
import sendEmail from '../helpers/mailer.js';
import { defaultEmailFormat } from '../utils/defaultMailFormat.js';
import { defaultEmptyResponse } from '../config/defaultResponses.js';
import { validationResult } from 'express-validator';

const generateToken = () => crypto.randomBytes(40).toString('hex');

const findUserByEmail = async (email, role) => {
  try {
    let user = null;
    let userRole = null;
    
    switch(role) {
      case 'user':
        user = await User.findOne({ email });
        userRole = 'user';
        break;
      case 'company':
        user = await Company.findOne({ email });
        userRole = 'company';
        break;
      case 'admin':
        user = await Admin.findOne({ email });
        userRole = 'admin';
        break;
      default:
        user = await User.findOne({ email }) || 
               await Company.findOne({ email }) || 
               await Admin.findOne({ email });
        if (user) {
          userRole = user instanceof User ? 'user' :
                     user instanceof Company ? 'company' :
                     'admin';
        }
    }
    
    return { user, role: userRole };
  } catch (error) {
    console.error('Error finding user:', error);
    return { user: null, role: null };
  }
};

export const requestPasswordReset = async (req, res) => {
  let response = defaultEmptyResponse();
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      response.message = "Validation failed";
      response.errors = errors.mapped();
      return res.status(400).json(response);
    }

    const { email, role } = req.body;
    
    const { user, role: userRole } = await findUserByEmail(email, role);
    if (!user) {
      response.success = true;
      response.message = 'If an account exists with this email, a reset link has been sent';
      return res.status(200).json(response);
    }
    
    await ForgetPassword.deleteMany({ email });
    
    const token = generateToken();
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000);
    
    await ForgetPassword.create({ 
      email, 
      token,
      expiresAt,
      role: userRole 
    });
    
    const resetLink = `${process.env.FRONTEND_URL}/auth/${userRole}/reset-password/${token}`;
    
    await sendEmail(
      email,
      'Password Reset Request',
      `Hi ${user.name || 'there'},\n\nPlease use this link to reset your password: ${resetLink}\n\nThis link will expire in 15 minutes.`,
      {
        html: defaultEmailFormat(
          "Password Reset Request",
          user.name || 'User',
          `
            <p>You requested to reset your password for ${process.env.APP_NAME || 'your account'}.</p>
            <p>Please click the button below to reset your password:</p>
            <a href="${resetLink}" 
              style="display: inline-block; padding: 10px 20px; background-color: #00786f; 
                    color: white; text-decoration: none; border-radius: 5px; margin: 15px 0;">
              Reset Password
            </a>
            <p>This link will expire in 15 minutes.</p>
            <p>If you didn't request this, please ignore this email.</p>
          `
        )
      }
    );
    
    response.success = true;
    response.message = 'Reset link sent if account exists';
    return res.status(200).json(response);
  } catch (error) {
    console.error('Password reset request error:', error);
    response.message = 'An error occurred while processing your request';
    return res.status(500).json(response);
  }
};

export const verifyToken = async (req, res) => {
  let response = defaultEmptyResponse();
  try {
    const { token } = req.body;

    if (!token || token.length !== 80) {
      response.message = 'Invalid token format';
      return res.status(400).json(response);
    }
    
    const record = await ForgetPassword.findOne({ token });
    
    if (!record) {
      response.message = 'Invalid or expired token';
      return res.status(400).json(response);
    }
    
    if (new Date() > record.expiresAt) {
      await ForgetPassword.deleteOne({ token });
      response.message = 'Token has expired';
      return res.status(400).json(response);
    }
    
    response.success = true;
    response.message = 'Token is valid';
    response.email = record.email;
    response.role = record.role;
    return res.status(200).json(response);
  } catch (error) {
    console.error('Token verification error:', error);
    response.message = 'An error occurred while verifying the token';
    return res.status(500).json(response);
  }
};

export const resetPassword = async (req, res) => {
  let response = defaultEmptyResponse();
  try {
    const { token, newPassword, email, role } = req.body;

    if (!token) {
      response.message = 'Token is required';
      return res.status(400).json(response);
    }

    const record = await ForgetPassword.findOne({ token });
    if (!record) {
      response.message = 'Invalid or expired token';
      return res.status(400).json(response);
    }
    
    if (new Date() > record.expiresAt) {
      await ForgetPassword.deleteOne({ token });
      response.message = 'Token has expired';
      return res.status(400).json(response);
    }
    
    const { user } = await findUserByEmail(record.email, record.role || role);
    if (!user) {
      await ForgetPassword.deleteOne({ token });
      response.message = 'User not found';
      return res.status(404).json(response);
    }
    
    const isSamePassword = await bcrypt.compare(newPassword, user.password);
    if (isSamePassword) {
      response.message = 'New password cannot be same as current password';
      return res.status(400).json(response);
    }
    
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);
    
    user.password = hashedPassword;
    await user.save();
    
    await ForgetPassword.deleteOne({ token });
    
    await sendEmail(
      user.email,
      'Password Changed',
      defaultEmailFormat(
        "Password Changed",
        user.name || 'User',
        `<p>Your password has been successfully changed.</p>`
      )
    );
    
    response.success = true;
    response.message = 'Password updated successfully';
    return res.status(200).json(response);
  } catch (error) {
    console.error('Password reset error:', error);
    response.message = 'An error occurred while resetting the password';
    return res.status(500).json(response);
  }
};

export default {
  requestPasswordReset,
  verifyToken,
  resetPassword
};