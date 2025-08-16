import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import Admin from '../models/Admin.js';
import { validationResult } from 'express-validator';
import { defaultEmptyResponse } from '../config/defaultResponses.js';
import { adminFormat } from '../config/formats.js';
import Notification from '../models/Notification.js';
import Job from '../models/Job.js';
import JobApplication from '../models/JobApplication.js';
import Project from '../models/Project.js';
import Company from '../models/Company.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

export const signInAdmin = async (req, res) => {
  let response = defaultEmptyResponse();
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      response.message = "Validation failed";
      Object.entries(errors.mapped()).map(([key, error]) => {
        response.errors = { ...response.errors, [key]: error.msg };
      });
      return res.status(400).json(response);
    }

    const { email, password } = req.body;

    const admin = await Admin.findOne({ email });
    if (!admin) {
      response.message = 'Invalid credentials';
      response.errors = { email: 'Email does not exist' };
      return res.status(401).json(response);
    }

    const isPasswordValid = await bcrypt.compare(password, admin.password);
    if (!isPasswordValid) {
      response.message = 'Invalid credentials';
      response.errors = { password: 'Incorrect password' };
      return res.status(401).json(response);
    }

    const token = jwt.sign({ id: admin._id, role: 'admin' }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRATION });

    const { password: _, ...adminData } = admin.toObject();
    adminData.role = 'admin';

    response.success = true;
    response.message = 'Sign in successful';
    response.token = token;
    response.admin = adminFormat(adminData);

    return res.status(200).json(response);
  } catch (error) {
    console.error('Error signing in admin:', error);
    response.message = 'Internal server error';
    response.errors = { general: error.message };
    return res.status(500).json(response);
  }
};

export const signOutAdmin = (req, res) => {
  let response = defaultEmptyResponse();
  try {
    res.clearCookie('token');
    response.success = true;
    response.message = 'Admin signed out successfully';
    return res.status(200).json(response);
  } catch (error) {
    console.error('Error signing out admin:', error);
    response.success = false;
    response.message = 'Internal server error';
    response.errors = { general: error.message };
    return res.status(500).json(response);
  }
};

export const getAdminProfile = async (req, res) => {
  let response = defaultEmptyResponse();
  try {
    const admin = await Admin.findById(req.user.id)
      .select('-password');

    if (!admin) {
      response.message = 'Admin not found';
      return res.status(404).json(response);
    }

    response.success = true;
    response.message = 'Admin profile fetched successfully';
    response.admin = adminFormat(admin);
    return res.status(200).json(response);
  } catch (error) {
    console.error('Error fetching admin profile:', error);
    response.message = 'Internal server error';
    response.errors = { general: error.message };
    return res.status(500).json(response);
  }
};

export const updateAdminProfile = async (req, res) => {
  let response = defaultEmptyResponse();
  try {
    const __filename = fileURLToPath(import.meta.url);
    const __dirname = path.dirname(__filename);
    const id = req.user.id;

    const admin = await Admin.findById(id);
    if (!admin) {
      response.success = false;
      response.message = 'Admin not found';
      return res.status(404).json(response);
    }

    if (req.file) {
      if (admin.image) {
        const oldImagePath = path.join(__dirname, '../../public', admin.image);
        if (fs.existsSync(oldImagePath)) {
          fs.unlink(oldImagePath, (err) => {
            if (err) console.error('Error deleting old image:', err);
          });
        }
      }
      admin.image = `/uploads/admins/${req.file.filename}`;
    }

    const fieldsToUpdate = ['name', 'phone'];
    fieldsToUpdate.forEach(field => {
      if (req.body[field] !== undefined) {
        admin[field] = req.body[field];
      }
    });

    const updatedAdmin = await admin.save();

    response.success = true;
    response.message = 'Admin profile updated successfully';
    response.admin = adminFormat(updatedAdmin);

    return res.status(200).json(response);
    
  } catch (error) {
    console.error("Error updating admin profile:", error);
    
    if (req.file) {
      const filePath = path.join(__dirname, '../../public/uploads/admins', req.file.filename);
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

export const updateAdminPassword = async (req, res) => {
  let response = defaultEmptyResponse();
  try {
    const id = req.user.id;
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      response.success = false;
      response.message = 'Current and new password are required';
      return res.status(400).json(response);
    }

    const admin = await Admin.findById(id);
    if (!admin) {
      response.success = false;
      response.message = 'Admin not found';

      return res.status(404).json(response);
    }

    const isMatch = await bcrypt.compare(currentPassword, admin.password);
    if (!isMatch) {
      response.success = false;
      response.message = 'Current password is incorrect';

      return res.status(401).json(response);
    }

    if (currentPassword === newPassword) {
      response.success = false;
      response.message = 'New password must be different from current password'

      return res.status(400).json(response);
    }

    if (newPassword.length < 8) {
      response.success = false;
      response.message = 'Password must be at least 8 characters '

      return res.status(400).json(response);
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    admin.password = hashedPassword;
    await admin.save();

    response.success = true;
    response.message = 'Password updated successfully'; 

    res.status(200).json(response);
  } catch (error) {
    console.error('Error updating password:', error);
    response.success = true;
    response.message = 'Failed to update password';

    res.status(500).json(response);
  }
};

export const getDashboardStats = async (req, res) => {
  let response = defaultEmptyResponse();
  try {
    const [
      totalCompanies,
      totalProjects,
      totalJobs,
      totalApplications,
      activeProjects,
      completedProjects,
      pendingApplications,
      approvedCompanies,
    ] = await Promise.all([
      Company.countDocuments(),
      Project.countDocuments(),
      Job.countDocuments(),
      JobApplication.countDocuments(),
      Project.countDocuments({ completionStatus: 'in_progress' }),
      Project.countDocuments({ completionStatus: 'completed' }),
      JobApplication.countDocuments({ status: 'pending' }),
      Company.countDocuments({ status: 'approved' }),
    ]);

    const recentJobs = await Job.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .populate('company', 'name')
      .populate('project', 'name');

    const recentApplications = await JobApplication.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .populate('job', 'name')
      .populate('user', 'name');

    const recentNotifications = await Notification.find()
      .sort({ createdAt: -1 })
      .limit(5);

    const applicationsByStatus = await JobApplication.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    const jobsByType = await Job.aggregate([
      { $group: { _id: '$jobType', count: { $sum: 1 } } }
    ]);

    const projectsByStatus = await Project.aggregate([
      { $group: { _id: '$completionStatus', count: { $sum: 1 } } }
    ]);

    const weeklyApplications = await JobApplication.aggregate([
      { 
        $match: { 
          createdAt: { $gte: new Date(new Date() - 7 * 24 * 60 * 60 * 1000) } 
        } 
      },
      { 
        $group: { 
          _id: { $dayOfWeek: '$createdAt' }, 
          count: { $sum: 1 } 
        } 
      },
      { $sort: { _id: 1 } }
    ]);

    const stats = {
      counts: {
        companies: totalCompanies,
        projects: totalProjects,
        jobs: totalJobs,
        applications: totalApplications,
        activeProjects,
        completedProjects,
        pendingApplications,
        approvedCompanies,
      },
      charts: {
        applicationsByStatus: applicationsByStatus.map(item => ({
          status: item._id,
          count: item.count
        })),
        jobsByType: jobsByType.map(item => ({
          type: item._id,
          count: item.count
        })),
        projectsByStatus: projectsByStatus.map(item => ({
          status: item._id,
          count: item.count
        })),
        weeklyApplications: Array(7).fill(0).map((_, i) => {
          const dayData = weeklyApplications.find(d => d._id === i + 1);
          return dayData ? dayData.count : 0;
        })
      },
      recent: {
        jobs: recentJobs,
        applications: recentApplications,
        notifications: recentNotifications,
      }
    };

    response.success = true;
    response.message = 'Dashboard statistics retrieved successfully';
    response.stats = stats;
    return res.status(200).json(response);
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    response.message = 'Internal server error';
    response.errors = { general: error.message };
    return res.status(500).json(response);
  }
};

export default {
  signInAdmin,
  signOutAdmin,
  getAdminProfile,
  getDashboardStats,
  updateAdminProfile,
  updateAdminPassword 
};