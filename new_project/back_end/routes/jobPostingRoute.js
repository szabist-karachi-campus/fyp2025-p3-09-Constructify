import express from 'express';
import { createJobPosting, getAllJobPostings } from '../controllers/jobPostingController.js';

const router = express.Router();

router.post('/create-job', createJobPosting);
router.get('/all-jobs', getAllJobPostings);

export default router;
