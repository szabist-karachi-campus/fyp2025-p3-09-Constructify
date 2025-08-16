import { Outlet, Link } from 'react-router-dom';
import Buildings from '../assets/PNGs/buildings.png'
import Header from '../components/dashboard/Header';
import Sidebar from '../components/dashboard/Sidebar';

const DashboardLayout = () => {
  return (  
     <div 
      className="text-teal-700 scroll-smooth scrollbar-track-slate-100 scrollbar-thumb-teal-500"
    >
      <Header />
      <div className="grid grid-cols-5 h-screen">
          <div className="bg-gray-200">
            <Sidebar />
          </div>
          <div className="col-span-4">
            <Outlet />
          </div>
      </div>          
    </div>
  );
};

export default DashboardLayout;
