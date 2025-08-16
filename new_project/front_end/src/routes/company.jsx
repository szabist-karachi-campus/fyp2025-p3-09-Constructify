import { Route, Navigate } from "react-router-dom"
import AuthMiddleware from "../middlewares/AuthMiddleware"
import RoleMiddleware from "../middlewares/RoleMiddleware"
import DashboardLayout from "../layouts/DashboardLayout"
import CompanyHome from "../views/dashboard/company/pages/CompanyHome/CompanyHome"
import CompanyProject from "../views/dashboard/company/pages/CompanyProject/List"
import CompanyProjectDetail from "../views/dashboard/company/pages/CompanyProject/Detail"
import CompanyProjectForm from "../views/dashboard/company/pages/CompanyProject/Form"
import CompanyJob from "../views/dashboard/company/pages/CompanyJob/List"
import CompanyJobDetail from "../views/dashboard/company/pages/CompanyJob/Detail"
import CompanyJobForm from "../views/dashboard/company/pages/CompanyJob/Form"
import CompanyProfile from "../views/dashboard/company/pages/CompanyProfile/Profile"

const CompanyRoutes = () => {
  return (
    <Route path="company" element={
      <AuthMiddleware key="company" signInPath="/auth/company/signin">
        <RoleMiddleware allowedRole="company">
          <DashboardLayout />
        </RoleMiddleware>
      </AuthMiddleware>
    }>
      <Route index element={<Navigate to="home" replace />} />
      <Route path="home" element={<CompanyHome />} />
      <Route path="profile" element={<CompanyProfile />} />
      <Route path="project">
        <Route index element={<CompanyProject />} />
        <Route path=":id" element={<CompanyProjectDetail />} />
        <Route path=":id/update" element={<CompanyProjectForm />}  />
        <Route path="create" element={<CompanyProjectForm />} />
      </Route>
      <Route path="job">
        <Route index element={<CompanyJob />} />
        <Route path=":id" element={<CompanyJobDetail />} />
        <Route path=":id/update" element={<CompanyJobForm />}  />
        <Route path="create" element={<CompanyJobForm />} />
      </Route>

    </Route>
  )
}

export default CompanyRoutes