import express from 'express';
import authRoutes from './authRoutes.js';
import userRoutes from './userRoutes.js';
import companyRoutes from './companyRoutes.js';
import adminRoutes from './adminRoutes.js';
import generalRoutes from './generalRoutes.js';
import jobPostingRoute from './jobPostingRoute.js';
import JobFormRoute from './JobFormRoute.js';
import StripeRoutes from './stripeRoutes.js';

const router = express.Router();

router.use('/auth', authRoutes);
router.use('/admin', adminRoutes);
router.use('/company', companyRoutes);
router.use('/general', generalRoutes);
router.use('/user', userRoutes);       
router.use('/checkout', StripeRoutes);       
router.use('/api', jobPostingRoute);
router.use('/api', JobFormRoute);
//router.use('/jobPosting', jobPostingRoute);


// router.use('/user', userRoutes);       
// router.use('/company', companyRoutes);  
// router.use('/admin', adminRoutes);

export default router;