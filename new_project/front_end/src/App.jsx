import { Route, BrowserRouter as Router, Routes } from 'react-router-dom';
import WebRoutes from "./routes/web";
import AuthRoutes from './routes/auth';
import AdminRoutes from './routes/admin';
import CompanyRoutes from './routes/company';
import UserRoutes from './routes/user';
import 'leaflet/dist/leaflet.css';
import { getFromLocalStorage } from './helpers/localStorageFile';

const App = () => {
  const role = getFromLocalStorage('role');

  return (
    <Router>
      <Routes>
        {WebRoutes()}
        {AuthRoutes()}
        <Route path="/dashboard">
          {role == 'admin' && AdminRoutes()}
          {role == 'company' && CompanyRoutes()}
          {role == 'user' && UserRoutes()}
        </Route>
        {/* <Route path="*" element={<div className="flex items-center justify-center text-8xl h-screen font-extrabold">Not Found</div>} /> */}
      </Routes>
    </Router>
  )
}

export default App;