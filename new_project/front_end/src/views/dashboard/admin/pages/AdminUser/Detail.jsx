import { useNavigate, useParams } from "react-router-dom";
import Image from "../../../../../assets/profile-bg-image/bg.jpg";
import { getUserById, updateUser } from "../../../../../api/userAPIs";
import { useDispatch } from "react-redux";
import { useEffect, useState } from "react";
import { 
  AiOutlineMore, 
  AiOutlineTool,
  AiOutlineWarning,
  AiOutlineSafety,
  AiOutlineClockCircle
} from "react-icons/ai";
import { 
  BsPerson,
  BsBriefcase,
  BsEnvelope,
  BsPhone,
  BsCalendar
} from "react-icons/bs";
import Dropdown from "../../../../../components/general/Dropdown";
import { HiOutlineLocationMarker, HiOutlinePhone } from "react-icons/hi";

const AdminUserDetail = () => {
    const { id } = useParams();
    const dispatch = useDispatch();
    const [userDetails, setUserDetails] = useState({});
    const [jobsData, setJobsData] = useState({ applied: [], published: [] });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const navigate = useNavigate();

    const initialFetch = () => {
        setLoading(true);
        setError(null);
        getUserById(dispatch, id, { getJobs: true })
            .then(response => {
                if (response.success) {
                    setUserDetails(response.user || {});
                    setJobsData(response.jobs || { applied: [], published: [] });
                } else {
                    setError(response.message || "Failed to load user details");
                }
            })
            .catch(err => {
                setError(err.message || "An unexpected error occurred");
                console.error("API Error:", err);
            })
            .finally(() => {
                setLoading(false);
            });
    };

    const getActionOptions = () => {
        return [
            {
                id: 1,
                label: "Update Details",
                icon: <AiOutlineTool size={16} />,
                onClick: () => navigate(`/dashboard/admin/user/${id}/update`), 
            },
        ];
    };

    const renderAboutSection = () => {
        const detailItems = [
            {
                icon: <BsEnvelope className="text-teal-500" size={18} />,
                name: "Email",
                value: userDetails.email || "Not provided",
                condition: true
            },
            {
                icon: <BsPhone className="text-teal-500" size={18} />,
                name: "Phone",
                value: userDetails.phone || "Not provided",
                condition: true
            },
            {
                icon: <BsCalendar className="text-teal-500" size={18} />,
                name: "Joined Date",
                value: userDetails.formattedCreatedAt || "Date not available",
                condition: true
            },
        ];

        return (
            <div className="w-full mx-auto my-5">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {detailItems.filter(item => item.condition).map((item, index) => (
                        <div key={index} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                            <div className="mt-0.5">{item.icon}</div>
                            <div>
                                <h4 className="font-medium text-gray-700">{item.name}</h4>
                                <p className="text-gray-600 text-sm">{item.value}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        );
    };

    const renderJobCard = (job, type = 'applied') => {
        return (
            <div onClick={() => navigate(`/dashboard/admin/job/${job.job?.id}`)} className="p-4 rounded-lg border border-gray-200 hover:border-teal-300 transition-all">
                <div className="flex justify-between items-start mb-3">
                    <div>
                        <h3 className="text-lg font-bold text-gray-800">{job.job?.name}</h3>
                        <p className="text-gray-500 text-sm">{job.job?.company?.name || 'No company'}</p>
                    </div>
                    <span className={`px-2.5 py-1 text-xs rounded-full ${
                        type === 'applied' ? 
                            (job.job?.status === 'approved' ? 'bg-green-100 text-green-800' :
                             job.job?.status === 'rejected' ? 'bg-red-100 text-red-800' :
                             'bg-yellow-100 text-yellow-800') :
                        'bg-blue-100 text-blue-800'
                    }`}>
                        {type === 'applied' ? job.job?.status : 'Published'}
                    </span>
                </div>

                <div className="grid grid-cols-2 gap-3 mb-3">
                    <div className="flex items-center gap-2">
                        <BsBriefcase className="text-gray-400" size={14} />
                        <div>
                            <p className="text-xs text-gray-500">Type</p>
                            <p className="text-sm font-medium capitalize">{job.job?.jobType || 'N/A'}</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <HiOutlineLocationMarker className="text-gray-400" size={14} />
                        <div>
                            <p className="text-xs text-gray-500">Location</p>
                            <p className="text-sm font-medium">{job.job?.location || 'Not specified'}</p>
                        </div>
                    </div>
                </div>

                <div className="text-sm text-gray-600 line-clamp-2">
                    {job.job?.description}
                </div>
            </div>
        );
    };

    const renderJobsSection = () => {
        if (loading) {
            return (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-pulse">
                    {[...Array(3)].map((_, i) => (
                        <div key={i} className="p-4 rounded-lg border border-gray-200 h-48 bg-gray-100"></div>
                    ))}
                </div>
            );
        }

        if (error) {
            return (
                <div className="p-8 text-center bg-red-50 rounded-lg">
                    <AiOutlineWarning className="mx-auto text-red-500 text-4xl mb-3" />
                    <h4 className="text-lg font-medium text-red-700">Failed to load jobs</h4>
                    <p className="text-red-500">{error}</p>
                    <button 
                        onClick={initialFetch}
                        className="mt-4 px-4 py-2 bg-teal-600 text-white rounded hover:bg-teal-700 transition-colors"
                    >
                        Retry
                    </button>
                </div>
            );
        }

        const hasAppliedJobs = jobsData.applied.length > 0;
        const hasPublishedJobs = jobsData.published.length > 0;

        if (!hasAppliedJobs && !hasPublishedJobs) {
            return (
                <div className="p-8 text-center bg-gray-50 rounded-lg">
                    <BsBriefcase className="mx-auto text-gray-400 text-4xl mb-3" />
                    <h4 className="text-lg font-medium text-gray-600">No Jobs Found</h4>
                    <p className="text-gray-500">
                        {userDetails.name || "This user"} currently has no job activity.
                    </p>
                </div>
            );
        }

        return (
            <div className="space-y-6">
                {hasAppliedJobs && (
                    <div>
                        <h3 className="text-lg font-semibold mb-3">Applied Jobs ({jobsData.applied.length})</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {jobsData.applied.map(job => renderJobCard(job, 'applied'))}
                        </div>
                    </div>
                )}
                
                {hasPublishedJobs && (
                    <div>
                        <h3 className="text-lg font-semibold mb-3">Published Jobs ({jobsData.published.length})</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {jobsData.published.map(job => renderJobCard(job, 'published'))}
                        </div>
                    </div>
                )}
            </div>
        );
    };

    useEffect(() => {
        initialFetch();
    }, [dispatch, id]);

    if (loading && Object.keys(userDetails).length === 0) {
        return (
            <div className="p-8 bg-teal-50 min-h-screen">
                <div className="bg-white rounded-lg shadow-md overflow-hidden animate-pulse">
                    <div className="h-60 w-full bg-gray-200"></div>
                    <div className="p-6">
                        <div className="flex items-center gap-4">
                            <div className="h-32 w-32 rounded-full bg-gray-200"></div>
                            <div className="flex-1 space-y-3">
                                <div className="h-6 bg-gray-200 rounded w-3/4"></div>
                                <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                            </div>
                        </div>
                        <div className="mt-8 space-y-6">
                            <div className="h-8 bg-gray-200 rounded w-1/4"></div>
                            <div className="h-4 bg-gray-200 rounded w-full"></div>
                            <div className="h-4 bg-gray-200 rounded w-5/6"></div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="p-4 md:p-8 bg-teal-50 min-h-screen">
            <div className="bg-white rounded-xl shadow-lg overflow-hidden">
                <div 
                    className="relative h-48 md:h-60 w-full bg-cover bg-center"
                    style={{ backgroundImage: `url(${Image})` }}
                >
                    <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-black/10 p-4 flex justify-end">
                        <Dropdown options={getActionOptions()} left>
                            <button className="text-white hover:bg-white/10 p-2 rounded-full transition-colors">
                                <AiOutlineMore size={24} />
                            </button>
                        </Dropdown>
                    </div>
                </div>
                
                <div className="relative px-4 md:px-6 -mt-28 mb-6 flex justify-center items-center gap-4">
                    <div className="relative">
                        {userDetails.image ? (
                            <img 
                                src={userDetails.image}
                                className="h-24 w-24 md:h-32 md:w-32 rounded-full border-4 border-white object-cover shadow-lg bg-teal-500/50" 
                                alt="User Profile"
                                onError={(e) => {
                                    e.target.onerror = null;
                                    e.target.src = "https://cdn-icons-png.flaticon.com/512/10446/10446694.png";
                                }}
                            />
                        ) : (
                            <div className="h-24 w-24 md:h-32 md:w-32 rounded-full border-4 border-white shadow-lg bg-teal-500 text-white flex items-center justify-center text-4xl md:text-5xl font-bold">
                                {userDetails.name?.charAt(0)?.toUpperCase() || "U"}
                            </div>
                        )}
                    </div>
                    
                    <div className="flex-1 text-white">
                        <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                            <div className="flex items-center gap-3">
                                <h1 className="text-xl md:text-2xl lg:text-3xl font-bold drop-shadow-md">
                                    {userDetails.name || "User Name"}
                                </h1>
                            </div>
                            <div className="text-sm md:text-base text-white/90 drop-shadow-md">
                                Member since: {userDetails.formattedCreatedAt || "N/A"}
                            </div>
                        </div>
                        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2 text-sm">
                            <div className="flex items-center gap-2">
                                <HiOutlinePhone size={16} />
                                <span>{userDetails.phone || "No role specified"}</span>
                            </div>
                            <a 
                                href={`mailto:${userDetails.email}`} 
                                className="hover:underline"
                            >
                                {userDetails.email || "No email"}
                            </a>
                        </div>
                    </div>
                </div>
                
                <div className="px-4 md:px-6">
                    <div className="flex items-center gap-2 bg-gray-100 px-4 py-2 rounded-t-lg">
                        <BsPerson className="text-teal-600" />
                        <h2 className="font-semibold text-gray-700">User Details</h2>
                    </div>
                    <div className="px-4 pb-6">
                        {renderAboutSection()}
                    </div>
                </div>

                <div className="px-4 md:px-6 pb-8">
                    <div className="flex items-center gap-2 bg-gray-100 px-4 py-2 rounded-t-lg">
                        <BsBriefcase className="text-teal-600" />
                        <h2 className="font-semibold text-gray-700">Job Activity</h2>
                    </div>
                    <div className="px-4 pt-4">
                        {renderJobsSection()}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminUserDetail;