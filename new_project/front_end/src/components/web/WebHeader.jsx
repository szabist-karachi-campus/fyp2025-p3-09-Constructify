import { Link } from "react-router-dom";
import Logo from "../../assets/logo.png";
import { AiOutlineUser } from "react-icons/ai";
import { AiOutlineUserAdd } from "react-icons/ai";

const WebHeader = () => {
  return (
    <header className="sticky drop-shadow-xl top-0 bg-neutral-100 flex justify-between items-center py-2 px-4 z-10">
      <div>
        <img src={Logo} className="inline h-12" alt="Project Logo" />
      </div>
      <div>

        <ul className="list-none space-x-2 flex">
          <li className="p-2 border-b-2 border-teal-600 text-teal-600 font-semibold rounded-md rounded-b-none cursor-pointer transition duration-200 hover:bg-teal-600/20 hover:text-slate-400" >
            <Link to="/auth/user/signin">
              <AiOutlineUser className="inline text-lg text-teal-600" /> Signin
            </Link></li>
          <li className="p-2 border-b-2 border-teal-600 text-teal-600 font-semibold rounded-md rounded-b-none cursor-pointer transition duration-200 hover:bg-teal-600/20 hover:text-slate-400" >
            <Link to="/auth/user/signup">
              <AiOutlineUserAdd className="inline text-lg text-teal-600" /> Sign Up
            </Link></li>
        </ul>
      </div>
    </header>
  );
};

export default WebHeader;
