import express from 'express';
import { authorizeRoles } from '../middleware/roleMiddleware.js';
import AdminControler from '../controllers/adminController.js';
import UserController from '../controllers/userController.js';
import CompanyController from '../controllers/companyController.js';
import {
  validateSignIn as validateUserSignIn,
  validateSignUp as validateUserSignUp,
} from '../validations/userValidations.js';
import {
  validateSignIn as validateCompanySignIn,
  validateSignUp as validateCompanySignUp,
} from '../validations/companyValidations.js';
import {
  validateSignIn as validateAdminSignIn,
} from '../validations/adminValidations.js';
import { resendVerification, validateVerification } from '../validations/validateVerification.js';
import ForgetPasswordController from '../controllers/forgetPasswordController.js';

const router = express.Router();

router.use('/forget', express.Router()
  .post('/request-reset', ForgetPasswordController.requestPasswordReset)
  .post('/verify-token', ForgetPasswordController.verifyToken)
  .post('/reset-password', ForgetPasswordController.resetPassword)
)

router.use('/user', express.Router()
  .post('/signin', validateUserSignIn, UserController.signInUser)
  .post('/resend', resendVerification, UserController.resendEmailUser)
  .post('/verify', validateVerification, UserController.confirmEmailUser)
  .post('/signup', validateUserSignUp, UserController.signUpUser)
);

router.use('/company', express.Router()
  .post('/signin', validateCompanySignIn, CompanyController.signInCompany)
  .post('/resend', resendVerification, CompanyController.resendEmailCompany)
  .post('/verify', validateVerification, CompanyController.confirmEmailCompany)
  .post('/signup', validateCompanySignUp, CompanyController.signUpCompany)
);

router.use('/admin', express.Router()
  .post('/signin', validateAdminSignIn, AdminControler.signInAdmin)
);


export default router;