import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  AiOutlineSearch, 
  AiOutlineUser, 
  AiOutlineUserAdd,
  AiOutlineClockCircle,
  AiOutlineDollar,
  AiOutlineEnvironment,
  AiOutlineCalendar,
  AiOutlineSafetyCertificate,
  AiOutlineStar,
  AiOutlineTeam
} from 'react-icons/ai';
import { FiBriefcase, FiBookmark, FiShare2, FiCopy } from 'react-icons/fi';
import { BsBuilding, BsCheckCircle, BsLightningCharge } from 'react-icons/bs';
import { fetchPublicJobs } from '../../../api/jobAPIs';
import WebHeader from '../../../components/web/WebHeader';
import WebFooter from '../../../components/web/WebFooter';
import { humanizeTime } from '../../../helpers/timeFormat';

const JobPortal = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterOption, setFilterOption] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
    const [copiedId, setCopiedId] = useState(null);
  const navigate = useNavigate();

  const handleCopyLink = async (jobId, e) => {
    e.stopPropagation();
    const url = `${window.location.origin}/job-portal/${jobId}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(jobId);
      setTimeout(() => setCopiedId(null), 2000);
    } catch (err) {
      console.error('Failed to copy link: ', err);
    }
  };

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        setLoading(true);
        const response = await fetchPublicJobs();
        setJobs(response.jobs);
      } catch (error) {
        console.error("Failed to fetch jobs:", error);
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchJobs();
  }, []);

  const formatSalary = (salary) => {
    if (!salary) return 'Not specified';
    
    if (salary.period === 'hourly') {
      return `$${salary.amount}/hr`;
    }
    
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: salary.currency || 'PKR',
      maximumFractionDigits: 0
    }).format(salary.amount);
  };

  const filteredJobs = jobs.filter(job => {
    const matchesSearch = job.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         job.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         (job.skillsRequired && job.skillsRequired.some(skill => 
                           skill.toLowerCase().includes(searchQuery.toLowerCase())));
    
    const matchesFilter = filterOption === 'All' || job.category === filterOption;
    
    return matchesSearch && matchesFilter;
  });

  const jobsPerPage = 4;
  const totalPages = Math.ceil(filteredJobs.length / jobsPerPage);
  const startIndex = (currentPage - 1) * jobsPerPage;
  const displayedJobs = filteredJobs.slice(startIndex, startIndex + jobsPerPage);

  const handleApplyClick = (jobId) => {
    const isLoggedIn = !!localStorage.getItem('token');
    navigate(isLoggedIn ? `/job-portal/apply/${jobId}` : '/auth/user/signin');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-teal-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white p-6 rounded-lg shadow-md max-w-md text-center">
          <h2 className="text-xl font-bold text-red-600 mb-2">Error Loading Jobs</h2>
          <p className="text-gray-700 mb-4">{error}</p>
          <button 
            onClick={() => window.location.reload()}
            className="bg-teal-600 text-white px-4 py-2 rounded-md hover:bg-teal-700"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <WebHeader />

      <section className="bg-gradient-to-r from-teal-700 to-teal-900 text-white py-12">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl font-bold mb-4">Find Your Dream Construction Job</h1>
          <p className="text-xl mb-8 max-w-2xl mx-auto">
            Browse thousands of construction jobs from top companies. Find the perfect fit for your skills and experience.
          </p>
          
          <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-lg p-2 flex flex-col md:flex-row">
            <div className="flex-grow relative">
              <AiOutlineSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 text-xl" />
              <input
                type="text"
                placeholder="Search by job title, company, or keywords..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-3 text-gray-800 focus:outline-none rounded-lg md:rounded-r-none"
              />
            </div>
            <select
              value={filterOption}
              onChange={(e) => {
                setFilterOption(e.target.value);
                setCurrentPage(1);
              }}
              className="bg-gray-100 border-l border-gray-200 text-gray-700 px-4 py-3 focus:outline-none rounded-lg md:rounded-l-none mt-2 md:mt-0 md:w-48"
            >
              <option value="All">All Categories</option>
              <option value="Management">Management</option>
              <option value="Engineering">Engineering</option>
              <option value="Supervision">Supervision</option>
              <option value="Skilled Trade">Skilled Trade</option>
            </select>
          </div>
        </div>
      </section>

      <main className="container mx-auto px-4 py-8">
        <div className="bg-white rounded-lg shadow-sm p-4 mb-6 grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="flex items-center">
            <div className="bg-teal-100 p-3 rounded-full mr-3">
              <FiBriefcase className="text-teal-600 text-xl" />
            </div>
            <div>
              <p className="text-gray-500 text-sm">Total Jobs</p>
              <p className="font-bold text-lg">{jobs.length}</p>
            </div>
          </div>
          <div className="flex items-center">
            <div className="bg-blue-100 p-3 rounded-full mr-3">
              <BsBuilding className="text-blue-600 text-xl" />
            </div>
            <div>
              <p className="text-gray-500 text-sm">Companies</p>
              <p className="font-bold text-lg">{new Set(jobs.map(job => job.company?.id)).size}</p>
            </div>
          </div>
          <div className="flex items-center">
            <div className="bg-purple-100 p-3 rounded-full mr-3">
              <AiOutlineTeam className="text-purple-600 text-xl" />
            </div>
            <div>
              <p className="text-gray-500 text-sm">Active Applicants</p>
              <p className="font-bold text-lg">{jobs.reduce((sum, job) => sum + (job.applicationsCount || 0), 0)}+</p>
            </div>
          </div>
          <div className="flex items-center">
            <div className="bg-orange-100 p-3 rounded-full mr-3">
              <BsLightningCharge className="text-orange-600 text-xl" />
            </div>
            <div>
              <p className="text-gray-500 text-sm">Urgent Jobs</p>
              <p className="font-bold text-lg">{jobs.filter(job => job.isUrgent).length}</p>
            </div>
          </div>
        </div>

        <div className="mb-8">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-bold text-gray-800">
              {filterOption === 'All' ? 'All Jobs' : `${filterOption} Jobs`}
              <span className="text-gray-500 text-lg ml-2">({filteredJobs.length} found)</span>
            </h2>
            <div className="text-sm text-gray-500">
              Showing {Math.min(startIndex + 1, filteredJobs.length)}-
              {Math.min(startIndex + jobsPerPage, filteredJobs.length)} of {filteredJobs.length}
            </div>
          </div>

          {displayedJobs.length > 0 ? (
            <div className="space-y-4">
              {displayedJobs.map((job) => (
                <div key={job.id} onClick={() => navigate(`/job-portal/${job.id}`)} className={`bg-white rounded-xl shadow-md overflow-hidden border-l-4 ${job.applicationsCount < 5 ? 'border-teal-500' : 'border-gray-200'} hover:shadow-lg transition-shadow`}>
                  <div className="p-6">
                    <div className="flex flex-col md:flex-row md:justify-between md:items-start">
                      <div className="flex items-start mb-4 md:mb-0">
                        <div className="w-16 h-16 rounded-lg bg-gray-200 flex items-center justify-center mr-4">
                          {job.company?.image ? (
                            <img 
                              src={job.company.image} 
                              alt={job.company.name} 
                              className="w-full h-full object-cover rounded-lg"
                            />
                          ) : (
                            <BsBuilding className="text-gray-500 text-2xl" />
                          )}
                        </div>
                        <div>
                          <div className="flex items-center">
                            <h3 className="text-xl font-bold text-gray-800 mr-2">{job.name}</h3>
                            {job.isUrgent && (
                              <span className="bg-red-100 text-red-800 text-xs px-2 py-1 rounded-full flex items-center">
                                <BsLightningCharge className="mr-1" /> Urgent
                              </span>
                            )}
                            {job.isFeatured && (
                              <span className="bg-teal-100 text-teal-800 text-xs px-2 py-1 rounded-full flex items-center ml-2">
                                <AiOutlineStar className="mr-1" /> Featured
                              </span>
                            )}
                          </div>
                          <p className="text-gray-600">{job.company?.name || 'Company not specified'}</p>
                          <div className="flex flex-wrap items-center mt-1 text-sm text-gray-500">
                            <span className="flex items-center mr-3">
                              <AiOutlineEnvironment className="mr-1" /> {job.location || 'Location not specified'}
                            </span>
                            <span className="flex items-center mr-3">
                              <FiBriefcase className="mr-1" /> {job.jobType || 'Type not specified'}
                            </span>
                            <span className="flex items-center">
                              <AiOutlineClockCircle className="mr-1" /> Posted {humanizeTime(job.createdAt)}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="flex flex-col items-end">
                        <div className="text-lg font-bold text-teal-700 mb-2">
                          {formatSalary(job.salary)}
                          {job.salary?.isNegotiable && (
                            <span className="text-sm text-gray-500 ml-1">(Negotiable)</span>
                          )}
                        </div>
                        <div className="flex space-x-3">
                          <button 
                            onClick={(e) => handleCopyLink(job.id, e)}
                            className="text-gray-500 hover:text-gray-700 p-2 rounded-full hover:bg-gray-100 relative"
                            title="Copy link"
                          >
                            {copiedId === job.id ? (
                              <>
                                <FiCopy className="text-teal-600" />
                                <span className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 bg-gray-800 text-white text-xs px-2 py-1 rounded whitespace-nowrap">
                                  Copied!
                                </span>
                              </>
                            ) : (
                              <FiShare2 />
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                    
                    <div className="mt-4">
                      <p className="text-gray-700 mb-4 line-clamp-2">{job.description}</p>
                      
                      {job.requirements?.length > 0 && (
                        <div className="mb-4">
                          <h4 className="font-semibold text-gray-800 mb-2 flex items-center">
                            <BsCheckCircle className="mr-1 text-teal-600" /> Requirements
                          </h4>
                          <ul className="list-disc list-inside text-gray-700 text-sm pl-2 space-y-1">
                            {job.requirements.slice(0, 3).map((req, idx) => (
                              <li key={idx}>{req}</li>
                            ))}
                            {job.requirements.length > 3 && (
                              <li className="text-teal-600">+{job.requirements.length - 3} more</li>
                            )}
                          </ul>
                        </div>
                      )}
                      
                      {job.skillsRequired?.length > 0 && (
                        <div className="flex flex-wrap gap-2 mb-4">
                          {job.skillsRequired.map((skill, idx) => (
                            <span 
                              key={idx} 
                              className="bg-gray-100 text-gray-800 px-3 py-1 rounded-full text-sm"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      )}
                      
                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pt-4 border-t border-gray-100">
                        <div className="flex items-center text-sm text-gray-500 mb-2 sm:mb-0">
                          {job.deadline && (
                            <>
                              <AiOutlineCalendar className="mr-1" />
                              <span>Apply before: {new Date(job.deadline).toLocaleDateString('en-US', { 
                                year: 'numeric', 
                                month: 'short', 
                                day: 'numeric' 
                              })}</span>
                              <span className="mx-2">•</span>
                            </>
                          )}
                          <AiOutlineTeam className="mr-1" />
                          <span>{job.applicationsCount || 0} applicants</span>
                        </div>
                        <button
                          onClick={() => handleApplyClick(job.id)}
                          className="bg-teal-600 hover:bg-teal-700 text-white px-6 py-2 rounded-md transition-colors"
                        >
                          Apply Now
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-xl shadow-sm p-8 text-center">
              <div className="text-gray-400 mb-4">
                <AiOutlineSearch className="text-5xl mx-auto" />
              </div>
              <h3 className="text-xl font-bold text-gray-700 mb-2">No jobs found</h3>
              <p className="text-gray-500">
                {searchQuery 
                  ? `We couldn't find any jobs matching "${searchQuery}"`
                  : 'There are currently no jobs available in this category'}
              </p>
              {searchQuery && (
                <button 
                  onClick={() => setSearchQuery('')}
                  className="text-teal-600 hover:text-teal-800 mt-4"
                >
                  Clear search and try again
                </button>
              )}
            </div>
          )}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex justify-center items-center space-x-4">
            <button
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className={`px-4 py-2 rounded-md ${currentPage === 1 ? 'bg-gray-200 text-gray-500 cursor-not-allowed' : 'bg-white border border-gray-300 hover:bg-gray-50'}`}
            >
              Previous
            </button>
            
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              let pageNum;
              if (totalPages <= 5) {
                pageNum = i + 1;
              } else if (currentPage <= 3) {
                pageNum = i + 1;
              } else if (currentPage >= totalPages - 2) {
                pageNum = totalPages - 4 + i;
              } else {
                pageNum = currentPage - 2 + i;
              }
              
              return (
                <button
                  key={pageNum}
                  onClick={() => setCurrentPage(pageNum)}
                  className={`w-10 h-10 rounded-md ${currentPage === pageNum ? 'bg-teal-600 text-white' : 'bg-white border border-gray-300 hover:bg-gray-50'}`}
                >
                  {pageNum}
                </button>
              );
            })}
            
            {totalPages > 5 && currentPage < totalPages - 2 && (
              <span className="px-2">...</span>
            )}
            
            {totalPages > 5 && currentPage < totalPages - 2 && (
              <button
                onClick={() => setCurrentPage(totalPages)}
                className={`w-10 h-10 rounded-md ${currentPage === totalPages ? 'bg-teal-600 text-white' : 'bg-white border border-gray-300 hover:bg-gray-50'}`}
              >
                {totalPages}
              </button>
            )}
            
            <button
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages}
              className={`px-4 py-2 rounded-md ${currentPage === totalPages ? 'bg-gray-200 text-gray-500 cursor-not-allowed' : 'bg-white border border-gray-300 hover:bg-gray-50'}`}
            >
              Next
            </button>
          </div>
        )}
      </main>

      <section className="bg-teal-800 text-white py-12">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to advance your construction career?</h2>
          <p className="text-xl mb-8 max-w-2xl mx-auto">
            Create a free account to save jobs, get matched with opportunities, and receive alerts for new postings.
          </p>
          <div className="flex justify-center space-x-4">
            <Link 
              to="/auth/signup" 
              className="bg-white text-teal-800 hover:bg-gray-100 px-6 py-3 rounded-md font-medium transition-colors"
            >
              Sign Up Free
            </Link>
            <Link 
              to="/jobs" 
              className="border border-white text-white hover:bg-white hover:text-teal-800 px-6 py-3 rounded-md font-medium transition-colors"
            >
              Browse All Jobs
            </Link>
          </div>
        </div>
      </section>

      <WebFooter />
    </div>
  );
};

export default JobPortal;