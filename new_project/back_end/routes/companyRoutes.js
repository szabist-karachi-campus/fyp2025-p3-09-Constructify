import express from 'express';
import { authenticateToken } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';
import ProjectController from '../controllers/projectController.js';
import JobController from '../controllers/jobController.js';
import CompanyController from '../controllers/companyController.js';
import createUploader from '../middleware/uploadMiddleware.js';

const router = express.Router();

router.use(authenticateToken);
router.use(authorizeRoles('company'));

const uploadCompany = createUploader('companies');
router.use('/dashboard', express.Router()
  .get('/profile', CompanyController.getCompanyProfile)
  .put('/profile/info', uploadCompany.single("image"), CompanyController.updateCompanyProfile)
  .put('/profile/password', CompanyController.updateCompanyPassword)
)

const uploadProject = createUploader('projects');
router.use('/project', express.Router()
  .get('/options', ProjectController.getProjectsAsOption)
  .post('/', uploadProject.single("image"), ProjectController.createProject)
  .get('/projects', ProjectController.getProjects)
  .get('/:id', ProjectController.getProjectById)
  .put('/:id', uploadProject.single("image"), ProjectController.updateProject)
  .delete('/:id', ProjectController.deleteProject)
);

router.use('/job', express.Router()
  .post('/', JobController.createJob)
  .put('/:id', JobController.updateJob)
  .get('/jobs', JobController.getJobs)
  .get('/:id', JobController.getJobById)
  .delete('/:id', JobController.deleteJob)
);



export default router;