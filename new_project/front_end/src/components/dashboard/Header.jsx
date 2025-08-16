import Logo from "../../assets/logo.png";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { getFromLocalStorage } from "../../helpers/localStorageFile";
import { adminSignOut } from "../../api/adminAPIs";
import { companySignOut } from "../../api/companyAPIs";
import { userSignOut } from "../../api/userAPIs";
import Dropdown from "../general/Dropdown";
import { AiOutlineBell, AiOutlineMessage, AiOutlineQuestionCircle, AiOutlineSetting, AiOutlineUser } from "react-icons/ai";
import Badge from "../general/Badge";
import { fetchNotifications, markReadNotification } from "../../api/notificationAPIs";
import { useEffect, useState } from "react";
import { humanizeTime } from "../../helpers/timeFormat";

const Header = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const loadNotifications = async () => {
    try {
      const response = await fetchNotifications();
      if (response?.success) {
        setNotifications(response.notifications || []);
        setUnreadCount(response.unreadCount || 0);
      }
    } catch (error) {
      console.error("Failed to fetch notifications:", error);
      setNotifications([]);
      setUnreadCount(0);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    loadNotifications();
  }, []);

  const userDropDownOptions = [
    {
      id: 1,
      label: "Edit Profile",
      icon: <AiOutlineUser />,
      onClick: () => navigate("profile"), 
    },
    {
      id: 2,
      label: "Sign Out",
      icon: <AiOutlineUser />,
      onClick: () => {
        const role = getFromLocalStorage('role');
        window.location.href = role === 'admin' ? '/auth/admin/signin' : 
                            role === 'company' ? '/auth/company/signin' : 
                            role === 'user' ? '/auth/user/signin' : '/';
        role === 'admin' ? adminSignOut(dispatch) : 
        role === 'company' ? companySignOut(dispatch) : 
        role === 'user' ? userSignOut(dispatch) : null;
      }
    },
  ];

  const handleMarkAsRead = async (notificationId) => {
    try {
      await markReadNotification(notificationId);
      await loadNotifications();
    } catch (error) {
      console.error("Failed to mark notification as read:", error);
    }
  };

  const getAction = async (notification) => {
    if (!notification.read) {
      await handleMarkAsRead(notification.id);
    }

    if (notification.type === 'company-approval') {
      const data = JSON.parse(notification.data);
      const role = getFromLocalStorage('role');
      const paths = {
        admin: `/dashboard/admin/company/${data.companyId}`
      };
      if (paths[role]) {
        navigate(paths[role]);
      }
    }
  };

  const notificationDropdown = () => (
    <div className="h-80 w-72 min-h-full min-w-full p-2 overflow-y-auto overflow-x-hidden">
      <ul className="divide-y divide-dashed">
        <li className="px-1 py-2 border-b border-gray-200">
          <h3 className="font-medium text-gray-900">Notifications</h3>
          <p className="text-xs text-gray-500">{unreadCount} unread</p>
        </li>
        
        {loading ? (
          <li className="px-1 py-2 text-center">Loading notifications...</li>
        ) : notifications.length > 0 ? (
          notifications.map((notification) => (
            <li 
              onClick={() => getAction(notification)}
              key={notification.id}
              className={`flex items-center gap-2 justify-start px-1 py-2 hover:bg-gray-50 cursor-pointer ${
                !notification.read ? 'bg-blue-50' : ''
              }`}
            >
              {notification.image ? 
                <div>image</div> :  
                <div className="text-3xl font-extrabold text-teal-700 bg-teal-100 rounded-full h-10 w-10 flex justify-center items-center">
                  {notification.icon}
                </div>
              }
              <div className="flex flex-col w-[calc(100%-3rem)]">
                <strong className="mb-0 text-sm truncate">{notification.name}</strong>
                <small className="text-xs text-gray-600 mt-1 truncate">
                  {notification.message}
                </small>
                <small className="text-xs text-gray-400 mt-1">{humanizeTime(notification.formattedCreatedAt)}</small>
              </div>
            </li>
          ))
        ) : (
          <li className="px-1 py-2 text-center">No notifications</li>
        )}
        
        <li 
          className="px-1 py-2 text-center text-sm text-blue-600 hover:bg-gray-50 cursor-pointer border-t border-gray-200"
          onClick={() => navigate("notifications")}
        >
          View all notifications
        </li>
      </ul>
    </div>
  );

  return (
    <header className="sticky top-0 bg-neutral-100 flex justify-between items-center py-2 px-8 z-10 border-b border-gray-200">
      <div className="px-4">
        <img src={Logo} className="inline h-12" alt="Project Logo" />
      </div>
      <div className="flex items-center space-x-2">
        <Dropdown 
          left 
          customDropdown={notificationDropdown()} 
          width="w-80"
        >
          <div className="relative">
            <button className="text-xl p-2 bg-teal-500 rounded-full cursor-pointer">
              <AiOutlineBell className="text-white" />
            </button>
            {unreadCount > 0 && (
              <Badge 
                count={unreadCount} 
                className="absolute -top-1 -right-1"
              />
            )}
          </div>
        </Dropdown>
        
        <Dropdown left options={userDropDownOptions}>
          <button className="text-xl p-2 bg-teal-500 rounded-full cursor-pointer flex items-center">
            <AiOutlineUser className="text-white" />
          </button>
        </Dropdown>
        
        <div className="flex flex-col cursor-pointer">
          <h3 className="text-sm font-medium truncate">{getFromLocalStorage("name") || "User"}</h3>
          <small className="text-xs text-gray-500 truncate">{getFromLocalStorage("email") || "email@example.com"}</small>
        </div>
      </div>
    </header>
  );
};

export default Header;