const express = require('express');
const router = express.Router();
import JobPostingController from '@/controllers/JobPostingController.js';

router.post('/create-job', authenticateToken, authorizeRoles('company', 'admin'), JobPostingController.createJobPosting);  // Add route for creating job posts
