import { useState } from 'react';
import Logo from '../../assets/logo.png';
import { Link, useNavigate } from 'react-router-dom';
import { AiOutlineSearch, AiOutlineUser, AiOutlineUserAdd } from 'react-icons/ai';
import { FaHardHat } from 'react-icons/fa';
import { GiCargoCrane } from "react-icons/gi";

const JobPortal = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterOption, setFilterOption] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);
  const navigate = useNavigate();

  const jobs = [
    {
      title: "Architect Engineer Required",
      company: "ABC Construction",
      posted: "2025-04-13T08:30:00Z",
      experience: "Expert",
      description: "Looking for an experienced architect to design a commercial building.",
      tags: ["Architecture", "Design"],
      price: "PKR 25,000",
    },
    {
      title: "Site Supervisor",
      company: "BuildSmart Ltd.",
      posted: "2025-04-12T08:30:00Z",
      experience: "Intermediate",
      description: "Responsible for overseeing daily construction activities on-site.",
      tags: ["Construction", "Management"],
      price: "PKR 30,000",
    },
    {
      title: "Site Supervisor",
      company: "BuildSmart Ltd.",
      posted: "2025-04-12T08:30:00Z",
      experience: "Intermediate",
      description: "Responsible for overseeing daily construction activities on-site.",
      tags: ["Construction", "Management"],
      price: "PKR 30,000",
    },
    {
      title: "Site Supervisor",
      company: "BuildSmart Ltd.",
      posted: "2025-04-12T08:30:00Z",
      experience: "Intermediate",
      description: "Responsible for overseeing daily construction activities on-site.",
      tags: ["Construction", "Management"],
      price: "PKR 30,000",
    },
    {
      title: "Site Supervisor",
      company: "BuildSmart Ltd.",
      posted: "2025-04-12T08:30:00Z",
      experience: "Intermediate",
      description: "Responsible for overseeing daily construction activities on-site.",
      tags: ["Construction", "Management"],
      price: "PKR 30,000",
    },
    {
      title: "Civil Engineer",
      company: "Structify",
      posted: "2025-04-13T04:30:00Z",
      experience: "Expert",
      description: "Hiring a civil engineer for structural analysis and construction projects.",
      tags: ["Engineering", "Civil"],
      price: "PKR 50,000",
    },
    {
      title: "Electrical Engineer Required",
      company: "PowerBuild Solutions",
      posted: "2025-04-10T08:30:00Z",
      experience: "Expert",
      description: "Looking for an electrical engineer for power distribution in a construction site.",
      tags: ["Engineering", "Electrical"],
      price: "PKR 40,000",
    },
    {
      title: "Plumbing Specialist Needed",
      company: "WaterWorks Co.",
      posted: "2025-04-13T06:00:00Z",
      experience: "Intermediate",
      description: "Seeking an experienced plumber for high-rise construction.",
      tags: ["Plumbing", "Construction"],
      price: "PKR 35,000",
    },
    {
      title: "Mechanical Engineer",
      company: "GearUp Engineering",
      posted: "2025-04-13T07:00:00Z",
      experience: "Expert",
      description: "Hiring a mechanical engineer for HVAC design and systems installation.",
      tags: ["Mechanical", "HVAC"],
      price: "PKR 55,000",
    },
  ];

  const timeAgo = (date) => {
    const now = new Date();
    const inputDate = new Date(date);
    if (isNaN(inputDate.getTime())) return "Invalid date";

    const diffInSeconds = Math.floor((now - inputDate) / 1000);
    if (diffInSeconds < 60) return `${diffInSeconds} seconds ago`;
    else if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} minutes ago`;
    else if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} hours ago`;
    else if (diffInSeconds < 2592000) return `${Math.floor(diffInSeconds / 86400)} days ago`;
    else if (diffInSeconds < 31536000) return `${Math.floor(diffInSeconds / 2592000)} months ago`;
    else return `${Math.floor(diffInSeconds / 31536000)} years ago`;
  };

  const filteredJobs = jobs.filter(
    (job) =>
      (filterOption === 'All' || job.experience === filterOption) &&
      (job.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        job.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        job.tags.some((tag) => tag.toLowerCase().includes(searchQuery.toLowerCase())))
  );

  const jobsPerPage = 6;
  const totalPages = Math.ceil(filteredJobs.length / jobsPerPage);
  const startIndex = (currentPage - 1) * jobsPerPage;
  const displayedJobs = filteredJobs.slice(startIndex, startIndex + jobsPerPage);

  const handleApplyClick = () => {
    const isLoggedIn = !!localStorage.getItem('token');
    navigate(isLoggedIn ? '/JobForm' : '/auth/signin');
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="sticky top-0 bg-white/90 backdrop-blur-md shadow-md z-50 py-2 px-4 flex justify-between items-center">
        <img src={Logo} className="h-12" alt="Logo" />
        <ul className="flex gap-4">
          <li>
            <Link to="/auth/signin" className="text-teal-700 font-medium hover:text-teal-900 flex items-center gap-1">
              <AiOutlineUser /> Sign In
            </Link>
          </li>
          <li>
            <Link to="/auth/signup" className="text-teal-700 font-medium hover:text-teal-900 flex items-center gap-1">
              <AiOutlineUserAdd /> Sign Up
            </Link>
          </li>
        </ul>
      </header>
  
      {/* Hero + Search and Filter */}
<div className="px-6 pt-8 mb-10">
  {/* Heading + Subtext */}
  <div className="mb-6">
    <h2 className="text-3xl font-bold text-teal-900 mb-2">Job Portal</h2>
    <p className="text-lg text-gray-700">Find the best construction jobs tailored to your skillset!</p>
  </div>

  {/* Search Bar + Filter in the same row */}
  <div className="flex flex-wrap gap-4 max-w-3xl">
    {/* Search Bar */}
    <div className="flex-grow min-w-[250px] bg-white rounded-full shadow-lg flex items-center border border-gray-300">
      <input
        type="text"
        placeholder="Search for jobs..."
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        className="px-5 py-3 rounded-l-full bg-transparent w-full text-teal-900 focus:outline-none"
      />
      <AiOutlineSearch className="text-2xl mx-3 text-teal-900" />
    </div>

    {/* Filter Dropdown aligned next to the search bar */}
    <select
      value={filterOption}
      onChange={(e) => {
        setFilterOption(e.target.value);
        setCurrentPage(1);
      }}
      className="bg-white text-teal-900 rounded-full px-5 py-3 border border-gray-300 shadow-lg"
    >
      <option value="All">All</option>
      <option value="Expert">Expert</option>
      <option value="Intermediate">Intermediate</option>
    </select>
  </div>
</div>


      {/* Job Cards Grid */}
      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6 px-6 pb-12">
        {displayedJobs.length > 0 ? (
          displayedJobs.map((job, idx) => (
<div key={idx} className="bg-white/90 rounded-2xl shadow-lg p-6 flex flex-col justify-between hover:shadow-xl hover:scale-[1.02] transition-all duration-300">
<div className="flex justify-between items-start mb-2">
                <h2 className="text-lg font-semibold text-teal-900 flex items-center gap-1">
                   {job.title}
                </h2>
                <span className="text-sm font-bold text-teal-800">{job.price}</span>
              </div>
              <div className="text-sm text-gray-500 flex justify-between">
                <span>{job.company}</span>
                <span>{timeAgo(job.posted)}</span>
              </div>
              <p className="text-sm text-gray-800 mt-2">{job.description}</p>
              <div className="text-sm text-gray-700 mt-2">
                Experience Level: <strong>{job.experience}</strong>
              </div>
              <div className="flex flex-wrap gap-2 mt-4">
                {job.tags.map((tag, tagIdx) => (
                  <span key={tagIdx} className="px-3 py-1 bg-gray-200 rounded-full text-xs text-gray-700">
                    {tag}
                  </span>
                ))}
              </div>
              <button
                onClick={handleApplyClick}
                className="mt-4 self-start bg-teal-800 text-white px-4 py-2 rounded-full text-sm hover:bg-teal-900 transition"
              >
                Apply
              </button>
            </div>
          ))
        ) : (
          <div className="text-teal-800 font-semibold col-span-full text-center">No jobs found</div>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center gap-4 mb-12">
          <button
            onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
            disabled={currentPage === 1}
            className="bg-teal-700 text-white px-4 py-2 rounded-full disabled:opacity-50"
          >
            Previous
          </button>
          <span className="text-teal-800 font-medium py-2">Page {currentPage} of {totalPages}</span>
          <button
            onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
            disabled={currentPage === totalPages}
            className="bg-teal-700 text-white px-4 py-2 rounded-full disabled:opacity-50"
          >
            Next
          </button>
        </div>
      )}

      {/* Footer */}
      <footer className="bg-teal-700 text-white px-10 py-10 mt-auto">
        <div className="flex flex-wrap gap-6">
          <div className="flex-1 min-w-[200px]">
            <img src={Logo} className="w-40 mb-2" alt="Footer Logo" />
            <p>Build Today, Live Tomorrow</p>
          </div>
          <div className="flex-1 min-w-[200px]">
            <h3 className="font-bold mb-2">Constructify Inc.</h3>
            <p>Address: 567 Construction Lane, Career City</p>
            <p>Phone: (123) 456-7890</p>
            <p>Email: support@constructify.com</p>
          </div>
          <div className="flex-1 min-w-[200px]">
            <h3 className="font-bold mb-2">Quick Links</h3>
            <p>Jobs</p>
            <p>Companies</p>
            <p>Contact Us</p>
          </div>
          <div className="flex-1 min-w-[200px]">
            <h3 className="font-bold mb-2">Support</h3>
            <p>Contact Us Form</p>
            <p>Customer Support</p>
          </div>
          <div className="flex-1 min-w-[200px]">
            <h3 className="font-bold mb-2">Copyright</h3>
            <p>© 2024 Constructify Inc. All Rights Reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default JobPortal;
