import { Navigate, Route } from 'react-router-dom';
import UserHome from '../views/dashboard/user/pages/UserHome/UserHome';
import AuthMiddleware from '../middlewares/AuthMiddleware';
import RoleMiddleware from '../middlewares/RoleMiddleware';
import DashboardLayout from '../layouts/DashboardLayout';
import UserJob from '../views/dashboard/user/pages/UserJob/List';
import UserJobDetail from '../views/dashboard/user/pages/UserJob/Detail';

const UserRoutes = () => {
  return (
    <Route path="user" element={
      <AuthMiddleware key="user" signInPath="/auth/user/signin">
        <RoleMiddleware allowedRole="user">
          <DashboardLayout />
        </RoleMiddleware>
      </AuthMiddleware>
    }>
      <Route index element={<Navigate to="home" replace />} />
      <Route path="home" element={<UserHome />} />
       <Route path="job">
        <Route index element={<UserJob />} />
        <Route path=":id" element={<UserJobDetail />} />
      </Route>
    </Route>
  );
};

export default UserRoutes;