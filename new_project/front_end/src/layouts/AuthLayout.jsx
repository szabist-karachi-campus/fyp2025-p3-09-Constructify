import { Outlet, Link } from 'react-router-dom';
import Buildings from '../assets/PNGs/buildings.png'

const AuthLayout = () => {
  return (  
    <div className="h-screen overflow-auto flex flex-col">  
      <main className="flex-grow">
        <div className="flex items-center justify-center min-h-screen bg-teal-50">
         <h1 className='absolute top-5 left-5 font-extrabold text-2xl'>Constructify</h1>
          <div className='fixed h-screen w-3/4 bg-gradient-to-t from-teal-600 via-teal-400 to-teal-600 rounded-3xl rotate-12'>
          </div>
          <div className='z-20 w-screen'>
            <Outlet />
          </div>
          <img src={Buildings} className='fixed z-10 -bottom-72 min-w-screen' />
          
        </div>
      </main>
    </div>
  );
};

export default AuthLayout;
