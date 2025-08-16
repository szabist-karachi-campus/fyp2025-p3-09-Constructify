import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { 
  AiOutlineClockCircle,
  AiOutlineDollar,
  AiOutlineEnvironment,
  AiOutlineCalendar,
  AiOutlineSafetyCertificate,
  AiOutlineTeam,
  AiOutlineArrowLeft
} from 'react-icons/ai';
import { FiBriefcase, FiBookmark, FiShare2, FiCopy } from 'react-icons/fi';
import { BsBuilding, BsCheckCircle, BsLightningCharge } from 'react-icons/bs';
import { fetchPublicJobById } from '../../../api/jobAPIs';
import WebHeader from '../../../components/web/WebHeader';
import WebFooter from '../../../components/web/WebFooter';

const JobDetail = () => {
  const { id } = useParams();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [copied, setCopied] = useState(false);
  const navigate = useNavigate();

  const handleCopyLink = async () => {
    const url = `${window.location.origin}/job-portal/${id}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy link: ', err);
    }
  };

  useEffect(() => {
    const fetchJob = async () => {
      try {
        setLoading(true);
        const response = await fetchPublicJobById(id);
        
        if (response.success) {
          setJob(response.job);
        } else {
          throw new Error(response.message || 'Failed to fetch job');
        }
      } catch (error) {
        console.error("Failed to fetch job:", error);
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchJob();
  }, [id]);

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

  const handleApplyClick = () => {
    const isLoggedIn = !!localStorage.getItem('token');
    navigate(isLoggedIn ? `/job-portal/apply/${id}` : '/auth/user/signin');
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
          <h2 className="text-xl font-bold text-red-600 mb-2">Error Loading Job</h2>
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

  if (!job) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white p-6 rounded-lg shadow-md max-w-md text-center">
          <h2 className="text-xl font-bold text-gray-800 mb-2">Job Not Found</h2>
          <p className="text-gray-700 mb-4">The job you're looking for doesn't exist or may have been removed.</p>
          <button 
            onClick={() => navigate('/jobs')}
            className="bg-teal-600 text-white px-4 py-2 rounded-md hover:bg-teal-700"
          >
            Browse Jobs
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
            <AiOutlineArrowLeft className="mr-1" /> Back to Jobs
          </button>
        </div>

        <div className="bg-white rounded-xl shadow-md overflow-hidden">
          <div className="p-6 md:p-8">
            {/* Job Header */}
            <div className="flex flex-col md:flex-row md:justify-between md:items-start mb-6">
              <div className="flex items-start mb-4 md:mb-0">
                <div className="w-20 h-20 rounded-lg bg-gray-200 flex items-center justify-center mr-4">
                  {job.company?.image ? (
                    <img 
                      src={job.company.image} 
                      alt={job.company.name} 
                      className="w-full h-full object-cover rounded-lg"
                    />
                  ) : (
                    <BsBuilding className="text-gray-500 text-3xl" />
                  )}
                </div>
                <div>
                  <div className="flex items-center flex-wrap">
                    <h1 className="text-2xl font-bold text-gray-800 mr-3">{job.name}</h1>
                    {job.isUrgent && (
                      <span className="bg-red-100 text-red-800 text-sm px-3 py-1 rounded-full flex items-center mb-2 md:mb-0">
                        <BsLightningCharge className="mr-1" /> Urgent
                      </span>
                    )}
                  </div>
                  <p className="text-gray-600 text-lg">{job.company?.name || 'Company not specified'}</p>
                  <div className="flex flex-wrap items-center mt-2 text-gray-500">
                    <span className="flex items-center mr-4 mb-2">
                      <AiOutlineEnvironment className="mr-1" /> {job.location || 'Location not specified'}
                    </span>
                    <span className="flex items-center mr-4 mb-2">
                      <FiBriefcase className="mr-1" /> {job.jobType || 'Type not specified'}
                    </span>
                    <span className="flex items-center mb-2">
                      <AiOutlineCalendar className="mr-1" /> Apply before: {new Date(job.deadline).toLocaleDateString('en-US', { 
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
                  {formatSalary(job.salary)}
                  {job.salary?.isNegotiable && (
                    <span className="text-sm text-gray-500 ml-1">(Negotiable)</span>
                  )}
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

            {/* Job Details */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2">
                {/* Job Description */}
                <div className="mb-8">
                  <h2 className="text-xl font-bold text-gray-800 mb-4">Job Description</h2>
                  <div className="prose max-w-none text-gray-700">
                    {job.description.split('\n').map((paragraph, i) => (
                      <p key={i} className="mb-4">{paragraph}</p>
                    ))}
                  </div>
                </div>

                {/* Requirements */}
                {job.requirements?.length > 0 && (
                  <div className="mb-8">
                    <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
                      <BsCheckCircle className="mr-2 text-teal-600" /> Requirements
                    </h2>
                    <ul className="list-disc pl-5 space-y-2 text-gray-700">
                      {job.requirements.map((req, idx) => (
                        <li key={idx}>{req}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Skills */}
                {job.skillsRequired?.length > 0 && (
                  <div className="mb-8">
                    <h2 className="text-xl font-bold text-gray-800 mb-4">Skills Required</h2>
                    <div className="flex flex-wrap gap-2">
                      {job.skillsRequired.map((skill, idx) => (
                        <span 
                          key={idx} 
                          className="bg-teal-100 text-teal-800 px-4 py-2 rounded-full text-sm"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Job Summary */}
              <div className="lg:col-span-1">
                <div className="bg-gray-50 rounded-lg p-6 sticky top-4">
                  <h2 className="text-xl font-bold text-gray-800 mb-4">Job Summary</h2>
                  <div className="space-y-4">
                    <div className="flex items-start">
                      <div className="text-teal-600 mr-3 mt-1">
                        <BsBuilding className="text-xl" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-700">Company</h3>
                        <p className="text-gray-600">{job.company?.name || 'Not specified'}</p>
                      </div>
                    </div>

                    <div className="flex items-start">
                      <div className="text-teal-600 mr-3 mt-1">
                        <FiBriefcase className="text-xl" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-700">Job Type</h3>
                        <p className="text-gray-600 capitalize">{job.jobType || 'Not specified'}</p>
                      </div>
                    </div>

                    <div className="flex items-start">
                      <div className="text-teal-600 mr-3 mt-1">
                        <AiOutlineDollar className="text-xl" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-700">Salary</h3>
                        <p className="text-gray-600">{formatSalary(job.salary)}</p>
                      </div>
                    </div>

                    <div className="flex items-start">
                      <div className="text-teal-600 mr-3 mt-1">
                        <AiOutlineEnvironment className="text-xl" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-700">Location</h3>
                        <p className="text-gray-600">{job.location || 'Not specified'}</p>
                      </div>
                    </div>

                    <div className="flex items-start">
                      <div className="text-teal-600 mr-3 mt-1">
                        <AiOutlineCalendar className="text-xl" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-700">Posted</h3>
                        <p className="text-gray-600">{new Date(job.createdAt).toLocaleDateString('en-US', { 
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
                        <h3 className="font-semibold text-gray-700">Applicants</h3>
                        <p className="text-gray-600">{job.applicationsCount || 0}</p>
                      </div>
                    </div>

                    {job.project?.name && (
                      <div className="flex items-start">
                        <div className="text-teal-600 mr-3 mt-1">
                          <AiOutlineSafetyCertificate className="text-xl" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-gray-700">Project</h3>
                          <p className="text-gray-600">{job.project.name}</p>
                        </div>
                      </div>
                    )}

                    <button
                      onClick={handleApplyClick}
                      className="w-full bg-teal-600 hover:bg-teal-700 text-white py-3 rounded-md font-medium transition-colors mt-6"
                    >
                      Apply Now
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

export default JobDetail;