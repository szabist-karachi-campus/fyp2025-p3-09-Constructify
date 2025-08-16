import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { validationResult } from 'express-validator';
import { defaultEmptyResponse } from '../config/defaultResponses.js';
import { jobApplicationFormat, jobFormat, userFormat } from '../config/formats.js';
import sendEmail from '../helpers/mailer.js';
import { defaultEmailFormat } from '../utils/defaultMailFormat.js';
import Verification from '../models/Verification.js';
import  JobApplication  from '../models/JobApplication.js';
import { fileURLToPath } from 'url';
import path from 'path';
import fs from 'fs';

export const signUpUser = async (req, res) => {
  let response = defaultEmptyResponse();
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      response.message = 'Validation failed';
      Object.entries(errors.mapped()).map(([key, error]) => {
        response.errors = {...response.errors, ...{[key]: error.msg}};
      });
      return res.status(400).json(response);
    }

    const { name, email, password, phone } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      response.message = 'Email already in use';
      response.errors = {...response.error, email: 'This email is already associated with an account'};
      return res.status(400).json(response);
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = new User({
      name,
      email,
      phone,
      password: hashedPassword,
      verified: false,
    });

    await newUser.save();

    const token = jwt.sign({ id: newUser._id, role: 'user' }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRATION });

    const { password: _, ...userData } = newUser.toObject();
    
    const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();

    await Verification.findOneAndUpdate(
      { email },
      { email, code: verificationCode, account: 'user' },
      { upsert: true, new: true }
    );

    sendEmail(
      userData.email,
      'Verify Your Email',
      `Hi ${userData.name},\n\nYour verification code is: ${verificationCode}`,
      { html: defaultEmailFormat("Verify Your Email", userData.name, `
        <p>Please use the following verification code:</p>
        <h2>${verificationCode}</h2>
        <p>This code will expire in 1 hour.</p>
      `)}
    );

    userData.role = 'user';

    response.success = true;
    response.message = 'User registered successfully';
    response.token = token;
    response.user = userFormat(userData);

    res.status(201).json(response);
  } catch (error) {
    console.error('Error registering user:', error);

    response.success = false;
    response.message = 'Internal server error';
    response.errors = { general: error.message };
    res.status(500).json(response);
  }
};

export const confirmEmailUser = async (req, res) => {
  let response = defaultEmptyResponse();
  try {
    const { email, code } = req.body;

    const verification = await Verification.findOne({ email });

    if (!verification) {
      response.message = 'Verification code not found or expired';
      response.errors = { email: 'No verification code found for this email or it has expired' };
      return res.status(400).json(response);
    }

    if (verification.code != code) {
      response.message = 'Invalid verification code';
      response.errors = { code: 'The verification code is incorrect' };
      return res.status(400).json(response);
    }

    const userData = await User.findOneAndUpdate({ email }, { verified: true });

    await Verification.deleteOne({ email });

    sendEmail(
      userData.email,
      'Welcome to Constructify! 🎉',
      `Hi ${userData.name},\n\nThank you for joining Constructify! We're excited to have you on board.`,
      { html: defaultEmailFormat("Welcome to Constructify!", userData.name,   
        `<p>We're thrilled to have you join our community of construction professionals!</p>
          <p>With Constructify, you can now:</p>
          <ul>
            <li>Manage your applied jobs history</li>
            <li>Find new jobs that suits to your skillset</li>
            <li>Track your progress</li>
          </ul>
          <p style="text-align: center;">
            <a href="${process.env.APP_URL}/dashboard/user" class="button">Go to Dashboard</a>
          </p>`
        )}
    );

    response.success = true;
    response.message = 'Email verified successfully';
    res.status(200).json(response);

  } catch (error) {
    console.error('Error confirming email:', error);
    response.message = 'Internal Server Error';
    response.errors = { general: error.message };
    res.status(500).json(response);
  }
};

export const resendEmailUser = async (req, res) => {
  let response = defaultEmptyResponse();
  try {
    const { email } = req.body;

    const user = await User.findOne({ email });

    if (!user) {
      response.message = 'User not found';
      response.errors = { email: 'No user found with this email' };
      return res.status(404).json(response);
    }

    if(user.verified) {
      response.message = 'User already verified';
      response.errors = { email: 'Email is already verified' };
      return res.status(404).json(response);
    }

    const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();

    await Verification.findOneAndUpdate(
      { email },
      { email, code: verificationCode, account: 'user' },
      { upsert: true, new: true }
    );

    sendEmail(
      user.email,
      'Verify Your Email',
      `Hi ${user.name},\n\nYour new verification code is: ${verificationCode}`,
      { 
        html: defaultEmailFormat(
          "Verify Your Email", 
          user.name, 
          `
            <p>Please use the following verification code:</p>
            <h2>${verificationCode}</h2>
            <p>This code will expire in 1 hour.</p>
          `
        )
      }
    );

    response.success = true;
    response.message = 'Verification code resent successfully';
    return res.status(200).json(response);

  } catch (error) {
    console.error('Error resending verification email:', error);
    response.message = 'Internal Server Error';
    response.errors = { general: error.message };
    return res.status(500).json(response);
  }
};

export const signInUser = async (req, res) => {
  let response = defaultEmptyResponse();
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      response.message = "Validation failed";
      Object.entries(errors.mapped()).map(([key, error]) => {
        response.errors = {...response.errors, ...{[key]: error.msg}};
      });
      return res.status(400).json(response);
    }

    const { email, password } = req.body;

    const user = await User.findOne({ email });
    
    if (!user) {
      response.message = 'Invalid credentials';
      response.errors = {...response.errors, email: 'Email does not exist'};
      return res.status(401).json(response);
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      response.message = 'Invalid credentials';
      response.errors = {...response.errors, password: 'Incorrect password'};
      return res.status(401).json(response);
    }

    if (!user.verified) {
      const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();

      await Verification.findOneAndUpdate(
        { email },
        { email, code: verificationCode, account: 'user' },
        { upsert: true, new: true }
      );

      sendEmail(
        user.email,
        'Verify Your Email',
        `Hi ${user.name},\n\nYour new verification code is: ${verificationCode}`,
        { 
          html: defaultEmailFormat(
            "Verify Your Email", 
            user.name, 
            `
              <p>Please use the following verification code:</p>
              <h2>${verificationCode}</h2>
              <p>This code will expire in 1 hour.</p>
            `
          )
        }
      );

      response.success = true;
      response.message = 'Email verification required';
      response.requiresVerification = true;
      response.email = user.email;
      return res.status(200).json(response);
    }

    const token = jwt.sign({ id: user._id, role: 'user' }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRATION });

    const { password: _, ...userData } = user.toObject();

    userData.role = 'user';

    response.success = true;
    response.message = 'Sign in successful';
    response.token = token;
    response.user = userFormat(userData);

    return res.status(200).json(response);
  } catch (error) {
    console.error('Error signing in user:', error);

    response.message = 'Internal Server Error';
    response.errors = { general: error.message };

    return res.status(500).json(response);
  }
};

export const getUserById = async (req, res) => {
  let response = defaultEmptyResponse();
  try {
    const { getJobs } = req.query;
    const userId = req.params.id;

    const user = await User.findById(userId).select('-password');
    
    if (!user) {
      response.message = 'User not found';
      response.errors.general = 'No user found with the provided ID';
      return res.status(404).json(response);
    }

    response.success = true;
    response.message = 'User fetched successfully';
    response.user = userFormat(user);

    if (getJobs === 'true') {
      const applications = await JobApplication.find({ user: userId })
          .populate({
            path: 'job',
            populate: {
              path: 'company',
              model: 'Company'
            }
          })
        .sort({ createdAt: -1 });
      
      const publishedJobs = user.role === 'company' 
        ? await Job.find({ company: userId }).sort({ createdAt: -1 })
        : [];
      
      response.jobs = {
        applied: applications.map(app => ({
          ...jobApplicationFormat(app),
          job: jobFormat(app.job)
        })),
        published: publishedJobs.map(job => jobFormat(job))
      };
    }

    res.status(200).json(response);
  } catch (error) {
    console.error('Error fetching user:', error);
    response.message = "Internal Server Error";
    response.errors = { general: error.message };
    res.status(500).json(response);
  }
};

export const signOutUser = (req, res) => {
  let response = defaultEmptyResponse();

  try {
    res.clearCookie('token');
    
    response.success = true;
    response.message = 'User signed out successfully';

    return res.status(200).json(response);
  } catch (error) {
    console.error('Error signing out user:', error);

    response.success = false;
    response.message = 'Internal server error';
    response.errors = { general: error.message };

    return res.status(500).json(response);
  }
};


export const getUsers = async (req, res) => {
  let response = defaultEmptyResponse();
  try {
    let query = {};
    let skip = 0;
    let limit = 10;

    if (req.query.page && req.query.perPage) {
      skip = (req.query.page - 1) * req.query.perPage;
      limit = req.query.perPage;
    }

    if (req.query.search) {
      const search = req.query.search;
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } }
      ];
    }

     const [users, total] = await Promise.all([
      User.find(query).select('-password').limit(limit).skip(skip),
      User.countDocuments(query)
    ]);

    response.success = true;
    response.message = 'Users fetched successfully';
    response.total = total;
    response.users = users.map(user => userFormat(user));
    res.status(200).json(response);
  } catch (error) {
    console.error("Error fetching users: ", error);
    response.message = "Internal server error";
    response.errors = { general: error.message };
    res.status(500).json(response);
  }
};

export const deleteUser = async (req, res) => {
  let response = defaultEmptyResponse();
  try {
    const { id } = req.params;

    const user = await User.findById(id);
    if (!user) {
      response.message = "User not found";
      return res.status(404).json(response);
    }

    await User.findByIdAndDelete(id);

    sendEmail(
      user.email,
      'User Account Deleted',
      `Hello ${user.name},\n\nWe regret to inform you that your user account has been deleted from our system.`,
      { html: defaultEmailFormat("User Account Deleted", user.name, `
       <p>We regret to inform you that your user account has been deleted from our system.</p>
        <p>If you believe this was a mistake, please contact us immediately.</p>
      `)}
    );

    response.success = true;
    response.message = "User deleted successfully";
    res.status(200).json(response);
  } catch (error) {
    console.error("Error deleting user: ", error);
    response.message = "Internal server error";
    response.errors = { general: error.message };
    res.status(500).json(response);
  }
};

export const updateUser = async (req, res) => {
  let response = defaultEmptyResponse();
  try {
    const { id } = req.params;
    
    const __filename = fileURLToPath(import.meta.url);
    const __dirname = path.dirname(__filename);

    const user = await User.findById(id);
    if (!user) {
      response.success = false;
      response.message = "User not found";
      return res.status(404).json(response);
    }

    if (req.file) {
      if (user.image) {
        const oldImagePath = path.join(__dirname, '../../public', user.image);
        if (fs.existsSync(oldImagePath)) {
          fs.unlink(oldImagePath, (err) => {
            if (err) console.error('Error deleting old image:', err);
          });
        }
      }
      user.image = `/uploads/users/${req.file.filename}`;
    }

    const fieldsToUpdate = ['name', 'email', 'phone', 'description', 'companyId', 'verified'];
    fieldsToUpdate.forEach(field => {
      if (req.body[field] !== undefined) {
        user[field] = req.body[field];
      }
    });

    const updatedUser = await user.save();

    const importantFields = ['email', 'verified'];
    const changedImportantFields = importantFields.filter(field => 
      req.body[field] !== undefined && req.body[field] !== user[field]
    );

    if (changedImportantFields.length > 0) {
      const changesList = changedImportantFields.map(field => {
        return `<li>${field}: ${req.body[field]}</li>`;
      }).join('');

      sendEmail(
        updatedUser.email,
        'User Account Updated',
        `Hello ${updatedUser.name},\n\nYour user account has been updated.`,
        { 
          html: defaultEmailFormat(
            "User Account Updated", 
            updatedUser.name, 
            `<p>Your user account has been updated with the following changes:</p>
             <ul>${changesList}</ul>`
          )
        }
      );
    }

    response.success = true;
    response.message = "User updated successfully";
    response.user = userFormat(updatedUser);
    return res.status(200).json(response);
    
  } catch (error) {
    console.error("Error updating user:", error);
    
    if (req.file) {
      const filePath = path.join(__dirname, '../../public/uploads/users', req.file.filename);
      if (fs.existsSync(filePath)) {
        fs.unlink(filePath, err => {
          if (err) console.error('Error cleaning up file:', err);
        });
      }
    }

    response.success = false;
    response.message = error.message || "Internal server error";
    return res.status(500).json(response);
  }
};

export const createUser = async (req, res) => {
  let response = defaultEmptyResponse();
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      response.message = 'Validation failed';
      Object.entries(errors.mapped()).map(([key, error]) => {
        response.errors = { ...response.errors, ...{ [key]: error.msg } };
      });
      return res.status(400).json(response);
    }

    const { name, email, phone, description, companyId } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      response.message = 'Email already in use';
      response.errors = { email: 'This email is already associated with an account' };
      return res.status(400).json(response);
    }

    const randomPassword = Math.random().toString(36).slice(-8);
    const hashedPassword = await bcrypt.hash(randomPassword, 10);

    const newUser = new User({
      name,
      email,
      phone,
      password: hashedPassword,
      description,
      companyId,
      verified: true, 
    });

    if (req.file) {
      newUser.image = `/uploads/users/${req.file.filename}`;
    }

    await newUser.save();

    sendEmail(
      newUser.email,
      'Your User Account Has Been Created',
      `Hi ${newUser.name},\n\nYour user account has been created by the admin.\n\nYour temporary password is: ${randomPassword}\n\nPlease change it after logging in.`,
      {
        html: defaultEmailFormat("Your User Account Has Been Created", newUser.name, `
          <p>Your user account has been created by the admin.</p>
          <p>Here are your login details:</p>
          <p><strong>Email:</strong> ${newUser.email}</p>
          <p><strong>Temporary Password:</strong> ${randomPassword}</p>
          <p>Please change your password after logging in for the first time.</p>
          <p style="text-align: center;">
            <a href="${process.env.APP_URL}/user/login" class="button">Login Now</a>
          </p>
        `)
      }
    );

    const { password: _, ...userData } = newUser.toObject();

    response.success = true;
    response.message = 'User created successfully';
    response.user = userFormat(userData);

    res.status(201).json(response);
  } catch (error) {
    console.error('Error creating user:', error);
    
    if (req.file) {
      const __filename = fileURLToPath(import.meta.url);
      const __dirname = path.dirname(__filename);
      const filePath = path.join(__dirname, '../../public/uploads/users', req.file.filename);
      if (fs.existsSync(filePath)) {
        fs.unlink(filePath, err => {
          if (err) console.error('Error cleaning up file:', err);
        });
      }
    }

    response.message = 'Internal Server Error';
    response.errors = { general: error.message };
    res.status(500).json(response);
  }
};

export default {
  signUpUser,
  signInUser,
  getUserById,
  signOutUser,
  confirmEmailUser,
  resendEmailUser,
  getUsers,
  deleteUser,
  updateUser,
  createUser,
};