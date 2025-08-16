import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  AiOutlineSearch,
  AiOutlineShopping,
  AiOutlineClockCircle,
  AiOutlineDollar,
  AiOutlineEnvironment,
  AiOutlineCalendar,
  AiOutlineSafetyCertificate,
  AiOutlineStar,
  AiOutlineTeam
} from 'react-icons/ai';
import {
  FiBriefcase,
  FiBookmark,
  FiShare2,
  FiRefreshCw,
  FiCopy
} from 'react-icons/fi';
import {
  BsBuilding,
  BsCheckCircle,
  BsLightningCharge,
  BsGeoAlt
} from 'react-icons/bs';
import { fetchPublicProjects } from '../../../api/projectAPIs';
import WebHeader from '../../../components/web/WebHeader';
import WebFooter from '../../../components/web/WebFooter';
import { humanizeTime } from '../../../helpers/timeFormat';

const ProjectMarketplace = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterOption, setFilterOption] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [copiedId, setCopiedId] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        setLoading(true);
        const response = await fetchPublicProjects();
        setProjects(response.projects);
      } catch (error) {
        console.error("Failed to fetch projects:", error);
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProjects();
  }, []);

  const formatPrice = (price) => {
    if (!price) return 'Not specified';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'PKR',
      maximumFractionDigits: 0
    }).format(price);
  };

  const handleCopyLink = async (projectId, e) => {
    e.stopPropagation();
    const url = `${window.location.origin}/project-market/${projectId}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(projectId);
      setTimeout(() => setCopiedId(null), 2000);
    } catch (err) {
      console.error('Failed to copy link: ', err);
    }
  };

  const filteredProjects = projects.filter(project => {
    const matchesSearch = project.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      project.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (project.tags && project.tags.some(tag =>
        tag.toLowerCase().includes(searchQuery.toLowerCase())));

    const matchesFilter = filterOption === 'All' || project.category === filterOption;

    return matchesSearch && matchesFilter;
  });

  const projectsPerPage = 4;
  const totalPages = Math.ceil(filteredProjects.length / projectsPerPage);
  const startIndex = (currentPage - 1) * projectsPerPage;
  const displayedProjects = filteredProjects.slice(startIndex, startIndex + projectsPerPage);

  const handleExpressInterest = (projectId, e) => {
    e.stopPropagation();
    const isLoggedIn = !!localStorage.getItem('token');
    navigate(isLoggedIn ? `/projects/express-interest/${projectId}` : '/auth/user/signin');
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
          <h2 className="text-xl font-bold text-red-600 mb-2">Error Loading Projects</h2>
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
          <h1 className="text-4xl font-bold mb-4">Construction Project Marketplace</h1>
          <p className="text-xl mb-8 max-w-2xl mx-auto">
            Browse thousands of construction projects from top companies. Find investment opportunities that match your criteria.
          </p>

          <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-lg p-2 flex flex-col md:flex-row">
            <div className="flex-grow relative">
              <AiOutlineSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 text-xl" />
              <input
                type="text"
                placeholder="Search by project name, location or keywords..."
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
              <option value="Residential">Residential</option>
              <option value="Commercial">Commercial</option>
              <option value="Industrial">Industrial</option>
              <option value="Infrastructure">Infrastructure</option>
            </select>
          </div>
        </div>
      </section>

      <main className="container mx-auto px-4 py-8">
        <div className="bg-white rounded-lg shadow-sm p-4 mb-6 grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="flex items-center">
            <div className="bg-teal-100 p-3 rounded-full mr-3">
              <BsBuilding className="text-teal-600 text-xl" />
            </div>
            <div>
              <p className="text-gray-500 text-sm">Total Projects</p>
              <p className="font-bold text-lg">{projects.length}</p>
            </div>
          </div>
          <div className="flex items-center">
            <div className="bg-blue-100 p-3 rounded-full mr-3">
              <AiOutlineDollar className="text-blue-600 text-xl" />
            </div>
            <div>
              <p className="text-gray-500 text-sm">Total Value</p>
              <p className="font-bold text-lg">
                {projects.reduce((sum, project) => sum + (project.estimatedCost || 0), 0).toLocaleString('en-US', {
                  style: 'currency',
                  currency: 'USD',
                  maximumFractionDigits: 0
                })}
              </p>
            </div>
          </div>
          <div className="flex items-center">
            <div className="bg-purple-100 p-3 rounded-full mr-3">
              <AiOutlineTeam className="text-purple-600 text-xl" />
            </div>
            <div>
              <p className="text-gray-500 text-sm">Active Investors</p>
              <p className="font-bold text-lg">{projects.reduce((sum, project) => sum + (project.interestedParties || 0), 0)}+</p>
            </div>
          </div>
          <div className="flex items-center">
            <div className="bg-orange-100 p-3 rounded-full mr-3">
              <BsLightningCharge className="text-orange-600 text-xl" />
            </div>
            <div>
              <p className="text-gray-500 text-sm">Urgent Projects</p>
              <p className="font-bold text-lg">{projects.filter(project => project.isUrgent).length}</p>
            </div>
          </div>
        </div>

        <div className="mb-8">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-bold text-gray-800">
              {filterOption === 'All' ? 'All Projects' : `${filterOption} Projects`}
              <span className="text-gray-500 text-lg ml-2">({filteredProjects.length} found)</span>
            </h2>
            <div className="text-sm text-gray-500">
              Showing {Math.min(startIndex + 1, filteredProjects.length)}-
              {Math.min(startIndex + projectsPerPage, filteredProjects.length)} of {filteredProjects.length}
            </div>
          </div>

          {displayedProjects.length > 0 ? (
            <div className="space-y-4">
              {displayedProjects.map((project) => (
                <div 
                  key={project.id} 
                  onClick={() => navigate(`/project-market/${project.id}`)} 
                  className={`bg-white rounded-xl shadow-md overflow-hidden border-l-4 ${project.interestedParties < 5 ? 'border-teal-500' : 'border-gray-200'} hover:shadow-lg transition-shadow cursor-pointer`}
                >
                  <div className="p-6">
                    <div className="flex flex-col md:flex-row md:justify-between md:items-start">
                      <div className="flex items-start mb-4 md:mb-0">
                        <div className="w-16 h-16 rounded-lg bg-gray-200 flex items-center justify-center mr-4">
                          {project?.image ? (
                            <img
                              src={project.image}
                              alt={project.name}
                              className="w-full h-full object-cover rounded-lg"
                            />
                          ) : (
                            <BsBuilding className="text-gray-500 text-2xl" />
                          )}
                        </div>
                        <div>
                          <div className="flex items-center">
                            <h3 className="text-xl font-bold text-gray-800 mr-2">{project.name}</h3>
                            {project.isUrgent && (
                              <span className="bg-red-100 text-red-800 text-xs px-2 py-1 rounded-full flex items-center">
                                <BsLightningCharge className="mr-1" /> Urgent
                              </span>
                            )}
                            {project.isFeatured && (
                              <span className="bg-teal-100 text-teal-800 text-xs px-2 py-1 rounded-full flex items-center ml-2">
                                <AiOutlineStar className="mr-1" /> Featured
                              </span>
                            )}
                          </div>
                          <p className="text-gray-600">{project.company?.name || 'Company not specified'}</p>
                          <div className="flex flex-wrap items-center mt-1 text-sm text-gray-500">
                            <span className="flex items-center mr-3">
                              <BsGeoAlt className="mr-1" /> {project.location || 'Location not specified'}
                            </span>
                            <span className="flex items-center mr-3">
                              <AiOutlineShopping className="mr-1" /> {project.type || 'Type not specified'}
                            </span>
                            <span className="flex items-center">
                              <AiOutlineClockCircle className="mr-1" /> Posted {humanizeTime(project.createdAt)}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="flex flex-col items-end">
                        <div className="text-lg font-bold text-teal-700 mb-2">
                          {formatPrice(project.estimatedCost)}
                        </div>
                        <div className="flex space-x-3">
                          <button 
                            onClick={(e) => handleCopyLink(project.id, e)}
                            className="text-gray-500 hover:text-gray-700 p-2 rounded-full hover:bg-gray-100 relative"
                            title="Copy link"
                          >
                            {copiedId === project.id ? (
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
                      <p className="text-gray-700 mb-4 line-clamp-2">{project.description}</p>

                      {project.features?.length > 0 && (
                        <div className="mb-4">
                          <h4 className="font-semibold text-gray-800 mb-2 flex items-center">
                            <BsCheckCircle className="mr-1 text-teal-600" /> Key Features
                          </h4>
                          <ul className="list-disc list-inside text-gray-700 text-sm pl-2 space-y-1">
                            {project.features.slice(0, 3).map((feature, idx) => (
                              <li key={idx}>{feature}</li>
                            ))}
                            {project.features.length > 3 && (
                              <li className="text-teal-600">+{project.features.length - 3} more</li>
                            )}
                          </ul>
                        </div>
                      )}

                      {project.tags?.length > 0 && (
                        <div className="flex flex-wrap gap-2 mb-4">
                          {project.tags.map((tag, idx) => (
                            <span
                              key={idx}
                              className="bg-gray-100 text-gray-800 px-3 py-1 rounded-full text-sm"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}

                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pt-4 border-t border-gray-100">
                        <div className="flex items-center text-sm text-gray-500 mb-2 sm:mb-0">
                          {project.deadline && (
                            <>
                              <AiOutlineCalendar className="mr-1" />
                              <span>Apply before: {new Date(project.deadline).toLocaleDateString('en-US', {
                                year: 'numeric',
                                month: 'short',
                                day: 'numeric'
                              })}</span>
                              <span className="mx-2">•</span>
                            </>
                          )}
                          <AiOutlineTeam className="mr-1" />
                          <span>{project.interestedParties || 0} interested</span>
                        </div>
                        <button
                          onClick={(e) => handleExpressInterest(project.id, e)}
                          className="bg-teal-600 hover:bg-teal-700 text-white px-6 py-2 rounded-md transition-colors"
                        >
                          Express Interest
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
                <AiOutlineShopping className="text-5xl mx-auto" />
              </div>
              <h3 className="text-xl font-bold text-gray-700 mb-2">No projects found</h3>
              <p className="text-gray-500">
                {searchQuery
                  ? `We couldn't find any projects matching "${searchQuery}"`
                  : 'There are currently no projects available in this category'}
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
          <h2 className="text-3xl font-bold mb-4">Ready to invest in construction projects?</h2>
          <p className="text-xl mb-8 max-w-2xl mx-auto">
            Create a free account to save projects, get matched with opportunities, and receive alerts for new listings.
          </p>
          <div className="flex justify-center space-x-4">
            <Link
              to="/auth/signup"
              className="bg-white text-teal-800 hover:bg-gray-100 px-6 py-3 rounded-md font-medium transition-colors"
            >
              Sign Up Free
            </Link>
            <Link
              to="/projects"
              className="border border-white text-white hover:bg-white hover:text-teal-800 px-6 py-3 rounded-md font-medium transition-colors"
            >
              Browse All Projects
            </Link>
          </div>
        </div>
      </section>

      <WebFooter />
    </div>
  );
};

export default ProjectMarketplace;