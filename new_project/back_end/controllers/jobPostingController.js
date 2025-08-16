// jobPostingController.js

import JobPosting from '../models/JobPosting.js';

// Controller to handle job posting creation
export async function createJobPosting(req, res) {
  try {
    const { title, company, email, salary, experience, description } = req.body;

    const jobPosting = new JobPosting({
      title,
      company,
      email,
      salary,
      experience,
      description,
    });

    await jobPosting.save();

    res.status(201).json({
      success: true,
      message: 'Job posted successfully',
      jobPosting,
    });
  } catch (error) {
    console.error('Error creating job posting:', error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
}


//get all jobs 
export async function getAllJobPostings(req, res) {
  try {
    const jobs = await JobPosting.find().sort({ createdAt: -1 });
    res.status(200).json({ success: true, jobs });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error fetching jobs', error: error.message });
  }
}

