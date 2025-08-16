import { Link } from "react-router-dom";
import { useState } from "react";
import { getFromLocalStorage } from "../../helpers/localStorageFile";
import { getSideBarOptions } from "../../config/sidebars.jsx";
import { AiOutlineSearch, AiOutlineUser } from "react-icons/ai";

const Sidebar = () => {
  const role = getFromLocalStorage("role");
  const image = getFromLocalStorage("image") || "Image";
  const username = getFromLocalStorage("name") || "User";
  const email = getFromLocalStorage("email") || "User";
  const sidebarOptions = getSideBarOptions(role);
  const [searchTerm, setSearchTerm] = useState("");

  const filteredOptions = sidebarOptions.filter((item) =>
    item.label.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div 
      className="min-h-full bg-neutral-100 text-teal-800 shadow-2xl flex flex-col overflow-x-hidden"
    >
      <nav className="flex flex-col flex-grow">   
        <div className="p-6 flex flex-col items-center border-b border-teal-400">
           <div className="relative">
              {image ? (
                <img 
                  src={image}
                  className="h-24 w-24 md:h-32 md:w-32 rounded-full border-4 border-white object-cover shadow-lg bg-teal-500/50" 
                  alt="Profile"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = "https://cdn-icons-png.flaticon.com/512/3177/3177440.png";
                  }}
                />
              ) : (
                  <div className="h-24 w-24 md:h-32 md:w-32 rounded-full border-4 border-white shadow-lg bg-teal-500 text-white flex items-center justify-center text-4xl md:text-5xl font-bold">
                      {username?.charAt(0)?.toUpperCase() || "A"}
                  </div>
              )}
          </div>
          <h1 className="text-lg font-bold tracking-wide text-center truncate w-full px-2 text-teal-900">
            {username}
          </h1>
          <p className="text-sm text-teal-700">{email}</p>
        </div>
        
        <div className="relative py-2 px-4 mb-2"> 
          <input
            type="text"
            placeholder="Search..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full p-3 pl-10 rounded-xl bg-teal-50 placeholder-teal-700 text-teal-900 
              focus:bg-teal-50/50 focus:outline-none transition-all duration-300 border border-teal-200"
          />
          <AiOutlineSearch className="absolute left-7 top-1/2 transform -translate-y-1/2 text-teal-500" />
        </div>
        
        <div className="py-2 px-4 flex flex-col gap-1"> 
          {filteredOptions.length > 0 ? (
            filteredOptions.map((item) => (
              <Link
                key={item.label}
                to={item.path}
                className="flex items-center px-5 py-2 rounded-lg transition-all duration-300 
                hover:bg-teal-200 hover:text-teal-900 shadow-md bg-teal-50 text-teal-800"
                aria-label={item.label}
              >
                {item.icon} <span className="ml-3 font-medium">{item.label}</span>
              </Link>
            ))
          ) : (
            <p className="text-center text-teal-600">No results found</p>
          )}
        </div>

        <div className="mt-auto px-4 py-2 border-t border-teal-300 text-center text-teal-600 text-sm">
          © 2025 Constructify
        </div>
      </nav>
    </div>
  );
};

export default Sidebar;