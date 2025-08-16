import { Route, Navigate } from "react-router-dom"
import AuthMiddleware from "../middlewares/AuthMiddleware"
import RoleMiddleware from "../middlewares/RoleMiddleware"
import DashboardLayout from "../layouts/DashboardLayout"
import AdminHome from "../views/dashboard/admin/pages/AdminHome/AdminHome"
import AdminCompany from "../views/dashboard/admin/pages/AdminCompany/List"
import AdminCompanyDetail from "../views/dashboard/admin/pages/AdminCompany/Detail"
import AdminProject from "../views/dashboard/admin/pages/AdminProject/List"
import AdminUser from "../views/dashboard/admin/pages/AdminUser/List"
import AdminUserDetail from "../views/dashboard/admin/pages/AdminUser/Detail"
import AdminProjectDetail from "../views/dashboard/admin/pages/AdminProject/Detail"
import AdminProduct from "../views/dashboard/admin/pages/AdminProduct/List"
import AdminProductDetail from "../views/dashboard/admin/pages/AdminProduct/Detail"
import AdminJob from "../views/dashboard/admin/pages/AdminJob/List"
import AdminJobDetail from "../views/dashboard/admin/pages/AdminJob/Detail"
import AdminProfile from "../views/dashboard/admin/pages/AdminProfile/Profile"
import AdminCompanyForm from "../views/dashboard/admin/pages/AdminCompany/Form"
import AdminUserForm from "../views/dashboard/admin/pages/AdminUser/Form"
import AdminProjectForm from "../views/dashboard/admin/pages/AdminProject/Form"
import AdminProductForm from "../views/dashboard/admin/pages/AdminProduct/Form"
import AdminQuery from "../views/dashboard/admin/pages/AdminQuery/List"
import QueryReply from "../views/dashboard/admin/pages/AdminQuery/QueryReply"

const AdminRoutes = () => {
  return (
    <Route path="admin" element={
      <AuthMiddleware key="admin" signInPath="/auth/admin/signin">
        <RoleMiddleware allowedRole="admin">
          <DashboardLayout />
        </RoleMiddleware>
      </AuthMiddleware>
    }>
      <Route index element={<Navigate to="home" replace />} />
      <Route path="home" element={<AdminHome />} />
      <Route path="profile" element={<AdminProfile />} />
      <Route path="company">
        <Route index element={<AdminCompany />}  />
        <Route path=":id" element={<AdminCompanyDetail />}  />
        <Route path=":id/update" element={<AdminCompanyForm />}  />
        <Route path="create" element={<AdminCompanyForm />}  />
      </Route>
      <Route path="user" >
        <Route index element={<AdminUser />} />
        <Route path=":id" element={<AdminUserDetail />} />
        <Route path=":id/update" element={<AdminUserForm />}  />
        <Route path="create" element={<AdminUserForm />}  />
      </Route>
      <Route path="project" >
        <Route index element={<AdminProject />} />
        <Route path=":id" element={<AdminProjectDetail />} />
        <Route path=":id/update" element={<AdminProjectForm />}  />
        <Route path="create" element={<AdminProjectForm />}  />
      </Route>
      <Route path="product" >
        <Route index element={<AdminProduct />} />
        <Route path=":id" element={<AdminProductDetail />} />
        <Route path=":id/update" element={<AdminProductForm />}  />
        <Route path="create" element={<AdminProductForm />}  />
      </Route>
      <Route path="job" >
        <Route index element={<AdminJob />} />
        <Route path=":id" element={<AdminJobDetail />} />
      </Route>
      <Route path="query" >
        <Route index element={<AdminQuery />} />
        <Route path=":id" element={<QueryReply />} />
      </Route>
    </Route>
  )
}

export default AdminRoutes