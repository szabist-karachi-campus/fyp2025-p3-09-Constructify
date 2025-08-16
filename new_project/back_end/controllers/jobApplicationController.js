import { defaultEmptyResponse } from '../config/defaultResponses.js';
import JobApplication from '../models/JobApplication.js';
import Job from '../models/Job.js';
import User from '../models/User.js';
import sendEmail from '../helpers/mailer.js';
import { defaultEmailFormat } from '../utils/defaultMailFormat.js';

export const applyForJob = async (req, res) => {
  let response = defaultEmptyResponse();
  
  try {
    if (!req.user || req.user.role !== 'user') {
      response.message = 'Unauthorized';
      response.errors = {general: 'Only regular users can apply for jobs.'};
      return res.status(403).json(response);
    }

    const { coverLetter } = req.body;
    if (!coverLetter || coverLetter.length < 100) {
      response.message = 'Validation error';
      response.errors = {coverLetter: 'Cover letter is required and should be at least 100 characters'};
      return res.status(400).json(response);
    }

    if (!req.file) {
      response.message = 'Validation error';
      response.errors = {cv: 'Resume file is required'};
      return res.status(400).json(response);
    }

    const job = await Job.findById(req.params.id);
    if (!job) {
      response.message = 'Not found';
      response.errors = {general: 'Job not found'};
      return res.status(404).json(response);
    }

    const existingApplication = await JobApplication.findOne({
      job: req.params.id,
      user: req.user.id
    });

    if (existingApplication) {
      response.message = 'Conflict';
      response.errors = {general: 'You have already applied for this job'};
      return res.status(409).json(response);
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      response.message = 'Not found';
      response.errors = {general: 'User not found'};
      return res.status(404).json(response);
    }

    const newApplication = new JobApplication({
      user: req.user.id,
      job: req.params.id,
      coverLetter,
      resumePath: req.file.path,
      status: 'submitted'
    });

    await newApplication.save();

    job.applicationsCount += 1;
    await job.save();

    await sendEmail(
      user.email,
      `Application Submitted for ${job.name}`,
      `Dear ${user.name},\n\nYour application for the position "${job.name}" has been successfully submitted.\n\nThank you for applying!`,
      {
        html: defaultEmailFormat(
          `Application Submitted for ${job.name}`,
          user.name,
          `
            <p>Your application for the position <strong>${job.name}</strong> has been successfully submitted.</p>
            <p>Here are the details of your application:</p>
            <ul>
              <li><strong>Position:</strong> ${job.name}</li>
              <li><strong>Company:</strong> ${job.company}</li>
              <li><strong>Application Date:</strong> ${new Date().toLocaleDateString()}</li>
            </ul>
            <p>We'll review your application and get back to you soon.</p>
            <p>Thank you for applying!</p>
          `
        )
      }
    );

    response.success = true;
    response.message = 'Job application submitted successfully';
    response.data = {
      applicationId: newApplication._id,
      jobTitle: job.name,
      company: job.company,
      appliedAt: newApplication.createdAt
    };

    return res.status(201).json(response);

  } catch (error) {
    console.error('Error applying for job:', error);

    if (error.name === 'ValidationError') {
      response.message = 'Validation error';
      response.errors = {};
      Object.keys(error.errors).forEach((key) => {
        response.errors[key] = error.errors[key].message;
      });
      return res.status(400).json(response);
    }

    if (error.code === 'LIMIT_FILE_SIZE') {
      response.message = 'File too large';
      response.errors = {cv: 'File size exceeds the limit'};
      return res.status(400).json(response);
    }

    if (error.message.includes('file type')) {
      response.message = 'Invalid file type';
      response.errors = {cv: error.message};
      return res.status(400).json(response);
    }

    response.message = 'Internal server error';
    response.errors = {general: error.message};
    return res.status(500).json(response);
  }
};

export default {
  applyForJob,
};