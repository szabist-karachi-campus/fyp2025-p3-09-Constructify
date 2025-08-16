import express from 'express';
import { authenticateToken } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';
import CompanyController from '../controllers/companyController.js';
import UserController from '../controllers/userController.js';
import ProjectController from '../controllers/projectController.js';
import ProductController from '../controllers/productController.js';
import JobController from '../controllers/jobController.js';
import AdminController from '../controllers/adminController.js';
import createUploader from '../middleware/uploadMiddleware.js';

const router = express.Router();

router.use(authenticateToken);
router.use(authorizeRoles('admin'));

const uploadAdmin = createUploader('admins');
router.use('/dashboard', express.Router()
  .get('/stats', AdminController.getDashboardStats)
  .get('/profile', AdminController.getAdminProfile)
  .put('/profile/info', uploadAdmin.single("image"), AdminController.updateAdminProfile)
  .put('/profile/password', AdminController.updateAdminPassword)
);

const uploadCompany = createUploader('companies');
router.use('/company', express.Router()
  .get('/options', CompanyController.getCompaniesAsOption)
  .get('/companies', CompanyController.getCompanies)
  .delete('/:id', CompanyController.deleteCompany)
  .put('/:id', uploadCompany.single("image"), CompanyController.updateCompany)
  .get('/:id', CompanyController.getCompanyById)
  .post('/', uploadCompany.single("image"), CompanyController.createCompany)
);

const uploadUser = createUploader('users');
router.use('/user', express.Router()
  .get('/users', UserController.getUsers)
  .delete('/:id', UserController.deleteUser)
  .put('/:id', uploadUser.single("image"), UserController.updateUser)
  .get('/:id', UserController.getUserById)
  .post('/', uploadUser.single("image"), UserController.createUser)
);

const uploadProject = createUploader('projects');
router.use('/project', express.Router()
  .get('/projects', ProjectController.getProjects)
  .delete('/:id', ProjectController.deleteProject)
  .put('/:id', uploadProject.single("image"), ProjectController.updateProject)
  .get('/:id', ProjectController.getProjectById)
  .post('/', uploadProject.single("image"), ProjectController.createProject)
);

const uploadProduct = createUploader('products');
router.use('/product', express.Router()
  .get('/products', ProductController.getProducts)
  .delete('/:id', ProductController.deleteProduct)
  .put('/:id', uploadProduct.single("image"), ProductController.updateProduct)
  .get('/:id', ProductController.getProductById)
  .post('/', uploadProduct.single("image"), ProductController.createProduct)
);

router.use('/job', express.Router()
.get('/jobs', JobController.getJobs)
.put('/:id', JobController.updateJob)
.get('/:id', JobController.getJobById)
);

export default router;