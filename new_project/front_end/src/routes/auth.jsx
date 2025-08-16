import { Route } from 'react-router-dom';
import AuthLayout from '../layouts/AuthLayout';
import UserSignIn from '../views/dashboard/user/auth/UserSignIn';
import UserSignUp from '../views/dashboard/user/auth/UserSignUp';
import CompanySignIn from '../views/dashboard/company/auth/CompanySignIn';
import CompanySignUp from '../views/dashboard/company/auth/CompanySignUp';
import UserVerify from '../views/dashboard/user/auth/UserVerify';
import CompanyVerify from '../views/dashboard/company/auth/CompanyVerify';
import AdminSignIn from '../views/dashboard/admin/auth/AdminSignIn';
import AdminForgetPassword from '../views/dashboard/admin/auth/AdminForgetPassword';
import AdminResetPassword from '../views/dashboard/admin/auth/AdminResetPassword';
import CompanyForgetPassword from '../views/dashboard/company/auth/CompanyForgetPassword';
import CompanyResetPassword from '../views/dashboard/company/auth/CompanyResetPassword';
import UserForgetPassword from '../views/dashboard/user/auth/UserForgetPassword';
import UserResetPassword from '../views/dashboard/user/auth/UserResetPassword';

const AuthRoutes = () => {
  return (
  <Route key="auth" path="/auth" element={<AuthLayout />}>
    <Route key="user" path="user">
      <Route path="signin" element={<UserSignIn />} />
      <Route path="signup" element={<UserSignUp />} />
      <Route path="verify" element={<UserVerify />} />
      <Route path="forget-password" element={<UserForgetPassword />} />
      <Route path="reset-password/:token" element={<UserResetPassword />} />
    </Route>
    
    <Route key="company" path="company">
      <Route path="signin" element={<CompanySignIn />} />
      <Route path="signup" element={<CompanySignUp />} />
      <Route path="verify" element={<CompanyVerify />} />
      <Route path="forget-password" element={<CompanyForgetPassword />} />
      <Route path="reset-password/:token" element={<CompanyResetPassword />} />
    </Route>

    <Route key="admin" path="admin">
      <Route path="signin" element={<AdminSignIn />} />
      <Route path="forget-password" element={<AdminForgetPassword />} />
      <Route path="reset-password/:token" element={<AdminResetPassword />} />
    </Route>
  </Route>
  )
};

export default AuthRoutes;