import { defaultEmptyResponse } from '../config/defaultResponses.js';
import { jobApplicationFormat, jobFormat } from '../config/formats.js';
import Job from "../models/Job.js";
import JobApplication from '../models/JobApplication.js';

export const getPublicJobs = async (req, res) => {
  let response = defaultEmptyResponse();
  try {
    let query = {status: 'published'};
    let skip = 0;
    let limit = 10;

    if (req.query.page && req.query.perPage) {
      skip = (req.query.page - 1) * req.query.perPage;
      limit = parseInt(req.query.perPage);
    }

    if (req.query.search) {
      const search = req.query.search;
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { location: { $regex: search, $options: 'i' } }
      ];
    }

    const [jobs, total] = await Promise.all([
      Job.find(query)
        .limit(limit)
        .skip(skip)
        .populate('company', 'name image')
        .populate('project', 'name')
        .lean(), 
      Job.countDocuments(query)
    ]);

    let formattedJobs = jobs.map(job => jobFormat(job));


    response.success = true;
    response.message = 'Jobs fetched successfully';
    response.total = total;
    response.jobs = formattedJobs;

    res.status(200).json(response);
  } catch (error) {
    console.error("Error fetching jobs: ", error);
    response.message = "Internal server error";
    response.errors = { ...response.errors, general: error.message };
    res.status(500).json(response);
  }
};


export const getJobs = async (req, res) => {
  let response = defaultEmptyResponse();
  try {
    let query = {};
    let skip = 0;
    let limit = 10;

    if (req.query.page && req.query.perPage) {
      skip = (req.query.page - 1) * req.query.perPage;
      limit = parseInt(req.query.perPage);
    }

    if (req.user?.role === 'company') {
      query.company = req.user.id;
    } else if (req.user?.role === 'user') {
      const applications = await JobApplication.find({ user: req.user.id }).select('job');
      const jobIds = applications.map(app => app.job);
      query._id = { $in: jobIds };
    }

    if (req.query.search) {
      const search = req.query.search;
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { location: { $regex: search, $options: 'i' } }
      ];
    }

    const [jobs, total] = await Promise.all([
      Job.find(query)
        .limit(limit)
        .skip(skip)
        .populate('company', 'name image')
        .populate('project', 'name')
        .lean(), 
      Job.countDocuments(query)
    ]);

    let formattedJobs = jobs.map(job => jobFormat(job));

    if (req.user?.role === 'user') {
      const applications = await JobApplication.find({
        user: req.user.id,
        job: { $in: jobs.map(job => job._id) }
      });

      formattedJobs = formattedJobs.map(job => {
        const application = applications.find(app => app.job.equals(job._id));
        return application ? {
          ...job,
          applicationStatus: application.status,
          applicationId: application._id
        } : job;
      });
    }

    response.success = true;
    response.message = 'Jobs fetched successfully';
    response.total = total;
    response.jobs = formattedJobs;

    res.status(200).json(response);
  } catch (error) {
    console.error("Error fetching jobs: ", error);
    response.message = "Internal server error";
    response.errors = { ...response.errors, general: error.message };
    res.status(500).json(response);
  }
};

export const getPublicJobById = async (req, res) => {
  let response = defaultEmptyResponse();
  try {
    const jobId = req.params.id;

    const job = await Job.findOne({
      _id: jobId,
      status: 'published'
    })
      .populate('company', 'name image')
      .populate('project', 'name image latitude longitude address')
      .lean(); 

    if (!job) {
      response.message = 'Job not found';
      response.errors = { ...response.errors, general: 'No published job found with the provided ID' };
      return res.status(404).json(response);
    }

    response.success = true;
    response.message = 'Job fetched successfully';
    response.job = jobFormat(job);

    res.status(200).json(response);
  } catch (error) {
    console.error('Error fetching job:', error);
    response.message = "Internal Server Error";
    response.errors = { ...response.errors, general: error.message };
    res.status(500).json(response);
  }
};

export const getJobById = async (req, res) => {
  let response = defaultEmptyResponse();
  try {
    const jobId = req.params.id;
    const { getApplicants } = req.query;

    const job = await Job.findById(jobId)
      .populate('company', 'name image')
      .populate('project', 'name image latitude longitude address')
      .lean(); 

    if (!job) {
      response.message = 'Job not found';
      response.errors = { ...response.errors, general: 'No job found with the provided ID' };
      return res.status(404).json(response);
    }

    const formattedJob = jobFormat(job);

    if (req.user.role === 'company' && job.company && job.company._id.toString() !== req.user.id) {
      response.message = 'Access Denied';
      response.errors = { ...response.errors, general: 'You are not allowed to access this job.' };
      return res.status(403).json(response);
    }

    response.success = true;
    response.message = 'Job fetched successfully';
    response.job = formattedJob;

    if (getApplicants === 'true' && (req.user.role === 'company' || req.user.role === 'admin')) {
      const applications = await JobApplication.find({ job: jobId })
        .populate('user', 'name email image')
        .sort({ createdAt: -1 })
        .lean();

      response.applications = applications.map(app => jobApplicationFormat(app));
    }
    else if (req.user.role === 'user') {
      const application = await JobApplication.findOne({
        job: jobId,
        user: req.user.id
      }).lean();

      if (application) {
        response.job.applicationStatus = application.status;
        response.job.applicationId = application._id;
      }
    }

    res.status(200).json(response);
  } catch (error) {
    console.error('Error fetching job:', error);
    response.message = "Internal Server Error";
    response.errors = { ...response.errors, general: error.message };
    res.status(500).json(response);
  }
};

export const createJob = async (req, res) => {
  let response = defaultEmptyResponse();
  try {
    if (!req.user || req.user.role !== 'company') {
      response.message = 'Unauthorized';
      response.errors.general = 'Only companies can create job posts';
      return res.status(403).json(response);
    }

    req.body.company = req.user.id;

    const {
      name,
      company,
      project,
      description,
      requirements,
      location,
      jobType,
      salary,
      category,
      skillsRequired,
      status,
      deadline
    } = req.body;

    if (!name || !company || !project || !description || !requirements || !location || !jobType || !category) {
      response.message = "Missing required fields";
      return res.status(400).json(response);
    }

    const newJob = new Job({
      name,
      company,
      project,
      description,
      requirements,
      location,
      jobType,
      salary,
      category,
      skillsRequired: skillsRequired || [],
      status: status || "draft",
      deadline
    });

    const savedJob = await newJob.save();

    const populatedJob = await Job.findById(savedJob._id)
      .populate('company', 'name image')
      .populate('project', 'name');

    response.success = true;
    response.message = "Job created successfully";
    response.job = jobFormat(populatedJob);

    res.status(201).json(response);
  } catch (error) {
    console.error("Error creating job:", error);

    if (error.name === 'ValidationError') {
      response.message = "Validation error";
      response.errors = {};
      Object.keys(error.errors).forEach((key) => {
        response.errors[key] = error.errors[key].message;
      });
      return res.status(400).json(response);
    }

    response.message = "Internal server error";
    response.errors = { general: error.message };
    res.status(500).json(response);
  }
};

export const updateJob = async (req, res) => {
  let response = defaultEmptyResponse();
  try {
    const jobId = req.params.id;
    const {
      name,
      project,
      description,
      requirements,
      location,
      jobType,
      salary,
      category,
      skillsRequired,
      status,
      deadline
    } = req.body;

    const job = await Job.findById(jobId);
    if (!job) {
      response.message = 'Job not found';
      return res.status(404).json(response);
    }

    if(req.user.role !== 'admin' && (req.user.role !== 'company' || job.company.toString() !== req.user.id)) {
      response.message = 'Unauthorized';
      response.errors = { general: 'You can only update your own jobs unless you are an admin' };
      return res.status(403).json(response);
    }

    job.name = name || job.name;
    job.project = project || job.project;
    job.description = description || job.description;
    job.requirements = requirements || job.requirements;
    job.location = location || job.location;
    job.jobType = jobType || job.jobType;
    job.salary = salary || job.salary;
    job.category = category || job.category;
    job.skillsRequired = skillsRequired || job.skillsRequired;
    job.status = status || job.status;
    job.deadline = deadline || job.deadline;

    const updatedJob = await job.save();
    const populatedJob = await Job.findById(updatedJob._id)
      .populate('company', 'name image')
      .populate('project', 'name');

    response.success = true;
    response.message = "Job updated successfully";
    response.job = jobFormat(populatedJob);

    res.status(200).json(response);
  } catch (error) {
    console.error("Error updating job:", error);

    if (error.name === 'ValidationError') {
      response.message = "Validation error";
      response.errors = {};
      Object.keys(error.errors).forEach((key) => {
        response.errors[key] = error.errors[key].message;
      });
      return res.status(400).json(response);
    }

    response.message = "Internal server error";
    response.errors = { general: error.message };
    res.status(500).json(response);
  }
};

export const deleteJob = async (req, res) => {
  let response = defaultEmptyResponse();
  try {
    const { id } = req.params;

    const company = await Job.findById(id);
    if (!company) {
      response.message = "Company not found";
      return res.status(404).json(response);
    }

    await Job.findByIdAndDelete(id);

    response.success = true;
    response.message = "Job deleted successfully";
    res.status(200).json(response);
  } catch (error) {
    console.error("Error deleting company: ", error);
    response.message = "Internal server error";
    response.errors = { general: error.message };
    res.status(500).json(response);
  }
};


export default {
  getJobs,
  getJobById,
  createJob,
  updateJob,
  getPublicJobs,
  getPublicJobById,
  deleteJob
};