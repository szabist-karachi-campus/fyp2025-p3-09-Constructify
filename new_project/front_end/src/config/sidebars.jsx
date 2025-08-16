import { AiOutlineHome, AiOutlineProject, AiOutlineShop, AiOutlinePrinter, AiOutlineTeam, AiOutlinePhone  } from "react-icons/ai";

export const userSideBar = [
  {
    icon: <AiOutlineHome />,
    label: "Home",
    path: "/dashboard/user/home",
  },
  {
    icon: <AiOutlineTeam />,
    label: "Applied Jobs",
    path: "/dashboard/user/job",
  },
];


export const companySideBar = [
  {
    icon: <AiOutlineHome />,
    label: "Home",
    path: "/dashboard/company/home",
  },
  {
    icon: <AiOutlineProject />,
    label: "Projects",
    path: "/dashboard/company/project",
  },  
  {
    icon: <AiOutlineTeam />,
    label: "Jobs",
    path: "/dashboard/company/job",
  },

];

export const adminSideBar = [
  {
    icon: <AiOutlineHome />,
    label: "Home",
    path: "/dashboard/admin/home",
  },
  {
    icon: <AiOutlineHome />,
    label: "Company",
    path: "/dashboard/admin/company",
  },
  {
    icon: <AiOutlineShop /> ,
    label: "User",
    path: "/dashboard/admin/user",
  },
  {
    icon: <AiOutlineProject />,
    label: "Projects",
    path: "/dashboard/admin/project",
  },
  {
    icon: <AiOutlineShop /> ,
    label: "Products",
    path: "/dashboard/admin/product",
  },
  {
    icon: <AiOutlineTeam /> ,
    label: "Jobs",
    path: "/dashboard/admin/job",
  },
  {
    icon: <AiOutlinePhone />,
    label: "Contact Queries",
    path: "/dashboard/admin/query",
  },
];

export const getSideBarOptions = (role = 'user') => {
  switch(role) {
    case 'user': 
      return userSideBar;
    case 'company':
      return companySideBar;
    case 'admin':
      return adminSideBar;
    default:
      return userSideBar;
  }
};