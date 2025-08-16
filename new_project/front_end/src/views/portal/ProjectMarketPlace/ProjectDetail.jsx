import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { 
  AiOutlineClockCircle,
  AiOutlineDollar,
  AiOutlineEnvironment,
  AiOutlineCalendar,
  AiOutlineSafetyCertificate,
  AiOutlineTeam,
  AiOutlineArrowLeft,
  AiOutlineShopping,
  AiOutlineTool
} from 'react-icons/ai';
import { 
  FiBriefcase, 
  FiBookmark, 
  FiShare2,
  FiCopy
} from 'react-icons/fi';
import { 
  BsBuilding, 
  BsCheckCircle, 
  BsLightningCharge,
  BsGeoAlt
} from 'react-icons/bs';
import { fetchPublicProject } from '../../../api/projectAPIs';
import WebHeader from '../../../components/web/WebHeader';
import WebFooter from '../../../components/web/WebFooter';

const ProjectDetail = () => {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [copied, setCopied] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProject = async () => {
      try {
        setLoading(true);
        const response = await fetchPublicProject(id);
        
        if (response.success) {
          setProject(response.project);
        } else {
          throw new Error(response.message || 'Failed to fetch project');
        }
      } catch (error) {
        console.error("Failed to fetch project:", error);
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProject();
  }, [id]);

  const formatPrice = (price) => {
    if (!price) return 'Not specified';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'PKR',
      maximumFractionDigits: 0
    }).format(price);
  };

  const handleCopyLink = async () => {
    const url = `${window.location.origin}/project-market/${id}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy link: ', err);
    }
  };

  const handleExpressInterest = (e) => {
    e.preventDefault();
    const isLoggedIn = !!localStorage.getItem('token');
    navigate(isLoggedIn ? `/project-market/express-interest/${id}` : '/auth/user/signin');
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
          <h2 className="text-xl font-bold text-red-600 mb-2">Error Loading Project</h2>
          <p className="text-gray-700 mb-4">{error}</p>
          <button 
            onClick={() => navigate(-1)}
            className="bg-teal-600 text-white px-4 py-2 rounded-md hover:bg-teal-700 mr-2"
          >
            Go Back
          </button>
          <button 
            onClick={() => window.location.reload()}
            className="bg-gray-200 text-gray-800 px-4 py-2 rounded-md hover:bg-gray-300"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white p-6 rounded-lg shadow-md max-w-md text-center">
          <h2 className="text-xl font-bold text-gray-800 mb-2">Project Not Found</h2>
          <p className="text-gray-700 mb-4">The project you're looking for doesn't exist or may have been removed.</p>
          <button 
            onClick={() => navigate('/projects')}
            className="bg-teal-600 text-white px-4 py-2 rounded-md hover:bg-teal-700"
          >
            Browse Projects
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <WebHeader />

      <main className="container mx-auto px-4 py-8">
        <div className="mb-6">
          <button 
            onClick={() => navigate(-1)}
            className="flex items-center text-teal-600 hover:text-teal-800"
          >
            <AiOutlineArrowLeft className="mr-1" /> Back to Projects
          </button>
        </div>

        <div className="bg-white rounded-xl shadow-md overflow-hidden">
          <div className="p-6 md:p-8">
            {/* Project Header */}
            <div className="flex flex-col md:flex-row md:justify-between md:items-start mb-6">
              <div className="flex items-start mb-4 md:mb-0">
                <div className="w-20 h-20 rounded-lg bg-gray-200 flex items-center justify-center mr-4">
                  {project?.image ? (
                    <img 
                      src={project.image} 
                      alt={project.name} 
                      className="w-full h-full object-cover rounded-lg"
                    />
                  ) : (
                    <BsBuilding className="text-gray-500 text-3xl" />
                  )}
                </div>
                <div>
                  <div className="flex items-center flex-wrap">
                    <h1 className="text-2xl font-bold text-gray-800 mr-3">{project.name}</h1>
                    {project.isUrgent && (
                      <span className="bg-red-100 text-red-800 text-sm px-3 py-1 rounded-full flex items-center mb-2 md:mb-0">
                        <BsLightningCharge className="mr-1" /> Urgent
                      </span>
                    )}
                  </div>
                  <p className="text-gray-600 text-lg">{project.company?.name || 'Company not specified'}</p>
                  <div className="flex flex-wrap items-center mt-2 text-gray-500">
                    <span className="flex items-center mr-4 mb-2">
                      <BsGeoAlt className="mr-1" /> {project.location || 'Location not specified'}
                    </span>
                    <span className="flex items-center mr-4 mb-2">
                      <AiOutlineShopping className="mr-1" /> {project.type || 'Type not specified'}
                    </span>
                    <span className="flex items-center mb-2">
                      <AiOutlineCalendar className="mr-1" /> Apply before: {new Date(project.deadline).toLocaleDateString('en-US', { 
                        year: 'numeric', 
                        month: 'short', 
                        day: 'numeric' 
                      })}
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex flex-col items-start md:items-end">
                <div className="text-xl font-bold text-teal-700 mb-3">
                  {formatPrice(project.estimatedCost)}
                </div>
                <div className="flex space-x-3">
                  <button 
                    onClick={handleCopyLink}
                    className="text-gray-500 hover:text-gray-700 p-2 rounded-full hover:bg-gray-100 relative"
                    title="Copy link"
                  >
                    {copied ? (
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

            {/* Project Details */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2">
                {/* Project Description */}
                <div className="mb-8">
                  <h2 className="text-xl font-bold text-gray-800 mb-4">Project Description</h2>
                  <div className="prose max-w-none text-gray-700">
                    {project.description.split('\n').map((paragraph, i) => (
                      <p key={i} className="mb-4">{paragraph}</p>
                    ))}
                  </div>
                </div>

                {/* Features */}
                {project.features?.length > 0 && (
                  <div className="mb-8">
                    <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
                      <BsCheckCircle className="mr-2 text-teal-600" /> Key Features
                    </h2>
                    <ul className="list-disc pl-5 space-y-2 text-gray-700">
                      {project.features.map((feature, idx) => (
                        <li key={idx}>{feature}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Requirements */}
                {project.requirements?.length > 0 && (
                  <div className="mb-8">
                    <h2 className="text-xl font-bold text-gray-800 mb-4">Investment Requirements</h2>
                    <ul className="list-disc pl-5 space-y-2 text-gray-700">
                      {project.requirements.map((req, idx) => (
                        <li key={idx}>{req}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Tags */}
                {project.tags?.length > 0 && (
                  <div className="mb-8">
                    <h2 className="text-xl font-bold text-gray-800 mb-4">Project Tags</h2>
                    <div className="flex flex-wrap gap-2">
                      {project.tags.map((tag, idx) => (
                        <span 
                          key={idx} 
                          className="bg-teal-100 text-teal-800 px-4 py-2 rounded-full text-sm"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Project Summary */}
              <div className="lg:col-span-1">
                <div className="bg-gray-50 rounded-lg p-6 sticky top-4">
                  <h2 className="text-xl font-bold text-gray-800 mb-4">Project Summary</h2>
                  <div className="space-y-4">
                    <div className="flex items-start">
                      <div className="text-teal-600 mr-3 mt-1">
                        <BsBuilding className="text-xl" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-700">Company</h3>
                        <p className="text-gray-600">{project.company?.name || 'Not specified'}</p>
                      </div>
                    </div>

                    <div className="flex items-start">
                      <div className="text-teal-600 mr-3 mt-1">
                        <AiOutlineShopping className="text-xl" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-700">Project Type</h3>
                        <p className="text-gray-600 capitalize">{project.type || 'Not specified'}</p>
                      </div>
                    </div>

                    <div className="flex items-start">
                      <div className="text-teal-600 mr-3 mt-1">
                        <AiOutlineDollar className="text-xl" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-700">Estimated Cost</h3>
                        <p className="text-gray-600">{formatPrice(project.estimatedCost)}</p>
                      </div>
                    </div>

                    <div className="flex items-start">
                      <div className="text-teal-600 mr-3 mt-1">
                        <BsGeoAlt className="text-xl" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-700">Location</h3>
                        <p className="text-gray-600">{project.location || 'Not specified'}</p>
                      </div>
                    </div>

                    <div className="flex items-start">
                      <div className="text-teal-600 mr-3 mt-1">
                        <AiOutlineCalendar className="text-xl" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-700">Posted</h3>
                        <p className="text-gray-600">{new Date(project.createdAt).toLocaleDateString('en-US', { 
                          year: 'numeric', 
                          month: 'long', 
                          day: 'numeric' 
                        })}</p>
                      </div>
                    </div>

                    <div className="flex items-start">
                      <div className="text-teal-600 mr-3 mt-1">
                        <AiOutlineTeam className="text-xl" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-700">Interested Parties</h3>
                        <p className="text-gray-600">{project.interestedParties || 0}</p>
                      </div>
                    </div>

                    <button
                      onClick={handleExpressInterest}
                      className="w-full bg-teal-600 hover:bg-teal-700 text-white py-3 rounded-md font-medium transition-colors mt-6"
                    >
                      Express Interest
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <WebFooter />
    </div>
  );
};

export default ProjectDetail;