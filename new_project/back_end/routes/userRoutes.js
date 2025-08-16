import express from 'express';
import { authenticateToken } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';
import JobController from '../controllers/jobController.js';

const router = express.Router();

router.use(authenticateToken);
router.use(authorizeRoles('user'));

router.use('/job', express.Router()
    .get('/jobs', JobController.getJobs)
    .get('/:id', JobController.getJobById)
);

export default router;