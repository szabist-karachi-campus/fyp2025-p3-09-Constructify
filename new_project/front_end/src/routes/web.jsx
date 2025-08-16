import { Route } from 'react-router-dom';
import Web from "../views/web";
import JobPostingForm from '../views/portal/JobPostingForm';
import ProjectMarketPlace from '../views/portal/ProjectMarketPlace/ProjectMarketPlace';
import JobPortal from '../views/portal/JobPortal/JobPortal';
import JobDetail from '../views/portal/JobPortal/JobDetail';
import ProjectDetail from '../views/portal/ProjectMarketPlace/ProjectDetail';
import ExpressInterest from '../views/portal/ProjectMarketPlace/ExpressInterest';
import JobForm from '../views/portal/JobPortal/JobForm';
import Marketplace from '../views/portal/MarketPlace/MaketPlace';
import MarketplaceProductForm from '../views/portal/MarketPlace/MarketplaceProductForm';
import SuccessPage from '../views/portal/SuccessPage';

const WebRoutes = () => {
  return (
    <Route path='/' key="web" >
      <Route  index element={<Web />} />
      <Route  path='job-portal' element={<JobPortal />} />
      <Route path="job-portal/:id" element={<JobDetail />} />
      <Route  path='job-portal/apply/:id' element={<JobForm />} />
      <Route  path='marketplace' element={<Marketplace />} />
      <Route  path='vendorregister' element={<MarketplaceProductForm />} />
       {/* <Route  path='jobpostingform' element={<JobPostingForm />} /> */}
       <Route  path='project-market' element={<ProjectMarketPlace />} />
       <Route  path='project-market/:id' element={<ProjectDetail />} />
       <Route  path='project-market/express-interest/:id' element={<ExpressInterest />} /> 
       <Route  path='success' element={<SuccessPage />} /> 
    </Route>
  )
};

export default WebRoutes;