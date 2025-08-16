import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import Company from '../models/Company.js';
import { validationResult } from 'express-validator';
import { defaultEmptyResponse } from '../config/defaultResponses.js';
import { companyFormat, jobFormat, optionFormat, projectFormat } from '../config/formats.js';
import sendEmail from '../helpers/mailer.js';
import { defaultEmailFormat } from '../utils/defaultMailFormat.js';
import Verification from '../models/Verification.js';
import Notification from '../models/Notification.js';
import Project from '../models/Project.js';
import Job from '../models/Job.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

export const signUpCompany = async (req, res) => {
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

    const { name, email, password, phone } = req.body;

    const existingCompany = await Company.findOne({ email });
    if (existingCompany) {
      response.message = 'Email already in use';
      response.errors = { ...response.errors, email: 'This email is already associated with an account' };
      return res.status(400).json(response);
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newCompany = new Company({
      name,
      email,
      phone,
      password: hashedPassword,
      verified: false,
      status: 'pending'
    });

    await newCompany.save();

    const token = jwt.sign({ id: newCompany._id, role: 'company' }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRATION });

    const { password: _, ...companyData } = newCompany.toObject();

    const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();

    await Verification.findOneAndUpdate(
      { email },
      { email, code: verificationCode, account: 'company' },
      { upsert: true, new: true }
    );

    sendEmail(
      companyData.email,
      'Verify Your Email',
      `Hi ${companyData.name},\n\nYour verification code is: ${verificationCode}`,
      {
        html: defaultEmailFormat("Verify Your Email", companyData.name, `
        <p>Please use the following verification code:</p>
        <h2>${verificationCode}</h2>
        <p>This code will expire in 1 hour.</p>
      `)
      }
    );

    companyData.role = 'company';

    response.success = true;
    response.message = 'Company registered successfully';
    response.token = token;
    response.company = companyFormat(companyData);

    res.status(201).json(response);
  } catch (error) {
    console.error('Error registering company:', error);
    response.message = 'Internal Server Error';
    response.errors = { general: error.message };
    res.status(500).json(response);
  }
};

export const confirmEmailCompany = async (req, res) => {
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

    const companyData = await Company.findOneAndUpdate({ email }, { verified: true });

    await Verification.deleteOne({ email });

    sendEmail(
      companyData.email,
      'Welcome to Constructify! 🎉',
      `Hi ${companyData.name},\n\nThank you for joining Constructify! We're excited to have you on board.`,
      {
        html: defaultEmailFormat("Welcome to Constructify!", companyData.name,
          `<p>We're thrilled to have you join our community of construction professionals!</p>
          <p>With Constructify, you can now:</p>
          <ul>
            <li>Manage your projects</li>
            <li>Find new hirings</li>
            <li>Find quality materials</li>
            <li>Track your progress</li>
          </ul>
          <p style="text-align: center;">
            <a href="${process.env.APP_URL}/dashboard/company" class="button">Go to Dashboard</a>
          </p>`
        )
      }
    );

    await Notification.create({
      image: companyData.image,
      icon: companyData.name.charAt(0),
      recipientType: 'Admin',
      from: companyData._id,
      fromType: 'Company',
      name: 'Company Approval',
      message: `Please Approve the ${companyData.name} as company.`,
      type: 'company-approval',
      data: JSON.stringify({
        companyId: companyData.id,
      })
    })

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

export const resendEmailCompany = async (req, res) => {
  let response = defaultEmptyResponse();
  try {
    const { email } = req.body;

    const company = await Company.findOne({ email });

    if (!company) {
      response.message = 'Company not found';
      response.errors = { email: 'No company found with this email' };
      return res.status(404).json(response);
    }

    if (company.verified) {
      response.message = 'Company already verified';
      response.errors = { email: 'Email is already verified' };
      return res.status(404).json(response);
    }

    const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();

    await Verification.findOneAndUpdate(
      { email },
      { email, code: verificationCode, account: 'company' },
      { upsert: true, new: true }
    );

    sendEmail(
      company.email,
      'Verify Your Email',
      `Hi ${company.name},\n\nYour new verification code is: ${verificationCode}`,
      {
        html: defaultEmailFormat(
          "Verify Your Email",
          company.name,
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

export const signInCompany = async (req, res) => {
  let response = defaultEmptyResponse();
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      response.message = "Validation failed";
      Object.entries(errors.mapped()).map(([key, error]) => {
        response.errors = { ...response.errors, ...{ [key]: error.msg } };
      });
      return res.status(400).json(response);
    }

    const { email, password } = req.body;

    const company = await Company.findOne({ email });

    if (!company) {
      response.message = 'Invalid credentials';
      response.errors = { ...response.errors, email: 'Email does not exist' };
      return res.status(401).json(response);
    }

    if (company.status !== 'approved') {
      if (company.status === 'rejected') {
        response.message = 'Your account has been rejected by admin';
      } else {
        response.message = 'Your account is not approved by admin yet';
      }
      return res.status(403).json(response);
    }

    const isPasswordValid = await bcrypt.compare(password, company.password);
    if (!isPasswordValid) {
      response.message = 'Invalid credentials';
      response.errors = { ...response.errors, password: 'Incorrect password' };
      return res.status(401).json(response);
    }

    if (!company.verified) {
      const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();

      await Verification.findOneAndUpdate(
        { email },
        { email, code: verificationCode, account: 'company' },
        { upsert: true, new: true }
      );

      sendEmail(
        company.email,
        'Verify Your Email',
        `Hi ${company.name},\n\nYour new verification code is: ${verificationCode}`,
        {
          html: defaultEmailFormat(
            "Verify Your Email",
            company.name,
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
      response.email = company.email;
      return res.status(200).json(response);
    }

    const token = jwt.sign({ id: company._id, role: 'company' }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRATION });

    const { password: _, ...companyData } = company.toObject();

    companyData.role = 'company';

    response.success = true;
    response.message = 'Sign in successful';
    response.token = token;
    response.company = companyFormat(companyData);

    return res.status(200).json(response);
  } catch (error) {
    console.error('Error signing in company:', error);

    response.message = 'Internal Server Error';
    response.errors = { general: error.message };

    return res.status(500).json(response);
  }
};

export const getCompanyById = async (req, res) => {
  let response = defaultEmptyResponse();
  try {
    const { getProjects, getJobs } = req.query; // Add getJobs to the query params
    const companyId = req.params.id;

    const company = await Company.findById(companyId).select('-password');

    if (!company) {
      response.message = 'Company not found';
      response.errors.general = 'No company found with the provided ID';
      return res.status(404).json(response);
    }

    response.success = true;
    response.message = 'Company fetched successfully';
    response.company = companyFormat(company);

    if (getProjects === 'true') {
      const projects = await Project.find({ owner: companyId })
        .sort({ createdAt: -1 });
      response.projects = projects.map(project => projectFormat(project));
    }

    if (getJobs === 'true') {
      const jobs = await Job.find({ company: companyId }).populate('company', 'id name image')
        .sort({ createdAt: -1 });
      response.jobs = jobs.map(job => jobFormat(job));
    }

    res.status(200).json(response);
  } catch (error) {
    console.error('Error fetching company:', error);
    response.message = "Internal Server Error";
    response.errors = { general: error.message };
    res.status(500).json(response);
  }
};

export const signOutCompany = (req, res) => {
  let response = defaultEmptyResponse();

  try {
    res.clearCookie('token');

    response.success = true;
    response.message = 'Company signed out successfully';

    return res.status(200).json(response);
  } catch (error) {
    console.error('Error signing out company:', error);

    response.success = false;
    response.message = 'Internal server error';
    response.errors = { general: error.message };

    return res.status(500).json(response);
  }
};

export const getCompanies = async (req, res) => {
  let response = defaultEmptyResponse();
  try {
    let query = {};
    let skip = 0;
    let limit = 10;

    if (req.query.page && req.query.perPage) {
      skip = (req.query.page - 1) * req.query.perPage;
      limit = req.query.perPage;
    }

    if (req.user.role === 'company') {
      query.owner = req.user.id;
    }

    if (req.query.status) {
      if (!['pending', 'approved', 'rejected'].includes(req.query.status)) {
        response.message = "Invalid status";
        return res.status(400).json(response);
      }
      query.status = req.query.status;
    }

    if (req.query.search) {
      const search = req.query.search;
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } }
      ];
    }

    const [companies, total] = await Promise.all([
      Company.find(query)
        .select('-password')
        .limit(limit)
        .skip(skip),
      Company.countDocuments(query)
    ]);

    response.success = true;
    response.message = 'Companies fetched successfully';
    response.total = total;
    response.companies = companies.map(company => companyFormat(company));
    res.status(200).json(response);
  } catch (error) {
    console.error("Error fetching companies: ", error);
    response.message = "Internal server error";
    response.errors = { general: error.message };
    res.status(500).json(response);
  }
};

export const updateCompany = async (req, res) => {
  let response = defaultEmptyResponse();
  try {
    const { id } = req.params;

    const __filename = fileURLToPath(import.meta.url);
    const __dirname = path.dirname(__filename);

    const company = await Company.findById(id);
    if (!company) {
      response.success = false;
      response.message = "Company not found";
      return res.status(404).json(response);
    }

    if (req.file) {
      if (company.image) {
        const oldImagePath = path.join(__dirname, '../../public', company.image);
        if (fs.existsSync(oldImagePath)) {
          fs.unlink(oldImagePath, (err) => {
            if (err) console.error('Error deleting old image:', err);
          });
        }
      }

      company.image = `/uploads/companies/${req.file.filename}`;
    }

    const fieldsToUpdate = ['status', 'name', 'email', 'phone', 'description', 'address', 'website', 'establishedYear'];
    fieldsToUpdate.forEach(field => {
      if (req.body[field] !== undefined) {
        company[field] = req.body[field];
      }
    });

    const updatedCompany = await company.save();

    const importantFields = ['status', 'email', 'name'];
    const changedImportantFields = importantFields.filter(field =>
      req.body[field] !== undefined && req.body[field] !== company[field]
    );

    let emailContent = '';
    if (changedImportantFields.length > 0) {
      const changesList = changedImportantFields.map(field => {
        return `<li>${field}: ${req.body[field]}</li>`;
      }).join('');

      emailContent = `<p>Your company account has been updated with the following changes:</p>
                      <ul>${changesList}</ul>`;

      if (req.body.status !== undefined) {
        emailContent = updatedCompany.status === 'approved'
          ? `<p>Congratulations! Your company account has been approved.</p>${emailContent}`
          : `<p>We regret to inform you that your company account is not approved.</p>${emailContent}`;
      }
    } else {
      emailContent = '<p>Your company account has been updated.</p>';
    }

    sendEmail(
      updatedCompany.email,
      'Company Account Updated',
      `Hello ${updatedCompany.name},\n\nYour company account has been updated.`,
      {
        html: defaultEmailFormat(
          "Company Account Updated",
          updatedCompany.name,
          emailContent
        )
      }
    );

    response.success = true;
    response.message = "Company updated successfully";
    response.company = companyFormat(updatedCompany);
    return res.status(200).json(response);

  } catch (error) {
    console.error("Error updating company:", error);

    if (req.file) {
      const filePath = path.join(__dirname, '../../public/uploads/companies', req.file.filename);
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

export const deleteCompany = async (req, res) => {
  let response = defaultEmptyResponse();
  try {
    const { id } = req.params;

    const company = await Company.findById(id);
    if (!company) {
      response.message = "Company not found";
      return res.status(404).json(response);
    }

    await Company.findByIdAndDelete(id);

    sendEmail(
      company.email,
      'Company Account Deleted',
      `Hello ${company.name},\n\nWe regret to inform you that your company account has been deleted from our system.`,
      {
        html: defaultEmailFormat("Company Account Deleted", company.name, `
       <p>We regret to inform you that your company account has been deleted from our system.</p>
        <p>If you believe this was a mistake, please contact us immediately.</p>
      `)
      }
    );

    response.success = true;
    response.message = "Company deleted successfully";
    res.status(200).json(response);
  } catch (error) {
    console.error("Error deleting company: ", error);
    response.message = "Internal server error";
    response.errors = { general: error.message };
    res.status(500).json(response);
  }
};

export const getCompaniesAsOption = async (req, res) => {
  let response = defaultEmptyResponse();
  try {
    const companies = await Company.find();

    response.success = true;
    response.message = 'Companies as option fetched';
    response.companies = companies.map(company => optionFormat(company, 'id', 'name'));
    res.status(200).json(response);
  } catch (error) {
    console.error("Error deleting company: ", error);
    response.message = "Internal server error";
    response.errors = { general: error.message };
    res.status(500).json(response);
  }
}

export const createCompany = async (req, res) => {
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

    const { name, email, phone, description, address, website, establishedYear } = req.body;

    const existingCompany = await Company.findOne({ email });
    if (existingCompany) {
      response.message = 'Email already in use';
      response.errors = { email: 'This email is already associated with an account' };
      return res.status(400).json(response);
    }

    const randomPassword = Math.random().toString(36).slice(-8);
    const hashedPassword = await bcrypt.hash(randomPassword, 10);

    const newCompany = new Company({
      name,
      email,
      phone,
      password: hashedPassword,
      description,
      address,
      website,
      establishedYear,
      verified: true,
      status: 'approved'
    });

    if (req.file) {
      newCompany.image = `/uploads/companies/${req.file.filename}`;
    }

    await newCompany.save();

    sendEmail(
      newCompany.email,
      'Your Company Account Has Been Created',
      `Hi ${newCompany.name},\n\nYour company account has been created by the admin.\n\nYour temporary password is: ${randomPassword}\n\nPlease change it after logging in.`,
      {
        html: defaultEmailFormat("Your Company Account Has Been Created", newCompany.name, `
          <p>Your company account has been created by the admin.</p>
          <p>Here are your login details:</p>
          <p><strong>Email:</strong> ${newCompany.email}</p>
          <p><strong>Temporary Password:</strong> ${randomPassword}</p>
          <p>Please change your password after logging in for the first time.</p>
          <p style="text-align: center;">
            <a href="${process.env.APP_URL}/company/login" class="button">Login Now</a>
          </p>
        `)
      }
    );

    const { password: _, ...companyData } = newCompany.toObject();

    response.success = true;
    response.message = 'Company created successfully';
    response.company = companyFormat(companyData);

    res.status(201).json(response);
  } catch (error) {
    console.error('Error creating company:', error);

    if (req.file) {
      const __filename = fileURLToPath(import.meta.url);
      const __dirname = path.dirname(__filename);
      const filePath = path.join(__dirname, '../../public/uploads/companies', req.file.filename);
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

export const getCompanyProfile = async (req, res) => {
  let response = defaultEmptyResponse();
  try {
    const company = await Company.findById(req.user.id)
      .select('-password');

    if (!company) {
      response.message = 'Company not found';
      return res.status(404).json(response);
    }

    response.success = true;
    response.message = 'Company profile fetched successfully';
    response.company = companyFormat(company);
    return res.status(200).json(response);
  } catch (error) {
    console.error('Error fetching company profile:', error);
    response.message = 'Internal server error';
    response.errors = { general: error.message };
    return res.status(500).json(response);
  }
};

export const updateCompanyProfile = async (req, res) => {
  let response = defaultEmptyResponse();
  try {
    const __filename = fileURLToPath(import.meta.url);
    const __dirname = path.dirname(__filename);
    const id = req.user.id;

    const company = await Company.findById(id);
    if (!company) {
      response.success = false;
      response.message = 'Company not found';
      return res.status(404).json(response);
    }

    if (req.file) {
      if (company.image) {
        const oldImagePath = path.join(__dirname, '../../public', company.image);
        if (fs.existsSync(oldImagePath)) {
          fs.unlink(oldImagePath, (err) => {
            if (err) console.error('Error deleting old image:', err);
          });
        }
      }
      company.image = `/uploads/companies/${req.file.filename}`;
    }

    const fieldsToUpdate = ['name', 'phone'];
    fieldsToUpdate.forEach(field => {
      if (req.body[field] !== undefined) {
        company[field] = req.body[field];
      }
    });

    const updatedCompany = await company.save();

    response.success = true;
    response.message = 'Company profile updated successfully';
    response.company = companyFormat(updatedCompany);

    return res.status(200).json(response);

  } catch (error) {
    console.error("Error updating company profile:", error);

    if (req.file) {
      const filePath = path.join(__dirname, '../../public/uploads/companies', req.file.filename);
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

export const updateCompanyPassword = async (req, res) => {
  let response = defaultEmptyResponse();
  try {
    const id = req.user.id;
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      response.success = false;
      response.message = 'Current and new password are required';
      return res.status(400).json(response);
    }

    const company = await Company.findById(id);
    if (!company) {
      response.success = false;
      response.message = 'Company not found';
      return res.status(404).json(response);
    }

    const isMatch = await bcrypt.compare(currentPassword, company.password);
    if (!isMatch) {
      response.success = false;
      response.message = 'Current password is incorrect';
      return res.status(401).json(response);
    }

    if (currentPassword === newPassword) {
      response.success = false;
      response.message = 'New password must be different from current password';
      return res.status(400).json(response);
    }

    if (newPassword.length < 8) {
      response.success = false;
      response.message = 'Password must be at least 8 characters';
      return res.status(400).json(response);
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    company.password = hashedPassword;
    await company.save();

    response.success = true;
    response.message = 'Password updated successfully';
    res.status(200).json(response);
  } catch (error) {
    console.error('Error updating password:', error);
    response.success = false;
    response.message = 'Failed to update password';
    res.status(500).json(response);
  }
};

export default {
  signUpCompany,
  signInCompany,
  getCompanyById,
  signOutCompany,
  confirmEmailCompany,
  resendEmailCompany,
  getCompanies,
  updateCompany,
  createCompany,
  deleteCompany,
  getCompaniesAsOption,
  getCompanyProfile,
  updateCompanyProfile,
  updateCompanyPassword,
};