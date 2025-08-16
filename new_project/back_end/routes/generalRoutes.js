import express from 'express';
import { authenticateToken } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';
import NotificationController from '../controllers/notificationController.js';
import ProjectController from '../controllers/projectController.js';
import ProductController from '../controllers/productController.js';
import JobController from '../controllers/jobController.js';
import QueryController from '../controllers/queryController.js';
import createUploader from '../middleware/uploadMiddleware.js';
import JobApplicationController from '../controllers/jobApplicationController.js';

const router = express.Router();

const uploadResume = createUploader('resumes');
const productUploader = createUploader('products');

router.use('/public', express.Router()
  .get('/projects', ProjectController.getOnSellProjects)
  .get('/project/:id', ProjectController.getOnSellProject)
  .post('/project/:id/bid', authenticateToken, authorizeRoles('company'), ProjectController.submitProjectBid)
  .get('/jobs', JobController.getPublicJobs)
  .get('/jobs/:id', JobController.getPublicJobById)
  .post('/job/apply/:id', uploadResume.single("cv"), authenticateToken, authorizeRoles('user'), JobApplicationController.applyForJob)
  .post('/query', QueryController.submitQuery)
  .get('/query/:id', QueryController.getQueryById)
  .get('/queries', QueryController.getQueries)
  .put('/query/:id', QueryController.updateQuery)
  .post('/query/:id/reply', QueryController.replyToQuery)
  .delete('/query/:id', QueryController.deleteQuery)
  .get('/products', ProductController.getProducts)
  .post('/product', productUploader.single('image'), ProductController.createProduct)
);

router.use(authenticateToken);
router.use(authorizeRoles('admin', 'company', 'user'));

router.use('/notification', express.Router()
    .get('/notifications', NotificationController.getNotifications)
    .put('/:notificationId', NotificationController.markAsRead) 
);

export default router;