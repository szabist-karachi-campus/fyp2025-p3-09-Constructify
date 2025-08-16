import { useNavigate, useParams } from "react-router-dom";
import Image from "../../../../../assets/profile-bg-image/bg.jpg";
import { getJobById, updateJob } from "../../../../../api/jobAPIs";
import { useDispatch } from "react-redux";
import { useEffect, useState } from "react";
import { 
  AiOutlineCheck, 
  AiOutlineMore, 
  AiOutlineTool,
  AiOutlineClockCircle,
  AiOutlineCloseCircle,
  AiOutlineWarning,
  AiOutlineEye,
  AiOutlineEyeInvisible
} from "react-icons/ai";
import { 
  BsBuildings, 
  BsGlobe, 
  BsCalendar, 
  BsCurrencyDollar,
  BsBriefcase,
  BsPerson
} from "react-icons/bs";
import { 
  HiOutlineLocationMarker,
  HiOutlineDocumentText
} from "react-icons/hi";
import { CiLocationOn } from "react-icons/ci";
import Dropdown from "../../../../../components/general/Dropdown";

const AdminJobDetail = () => {
    const { id } = useParams();
    const dispatch = useDispatch();
    const [jobDetails, setJobDetails] = useState({});
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [showApplications, setShowApplications] = useState(false);
    const navigate = useNavigate();

    const initialFetch = () => {
        setLoading(true);
        setError(null);
        getJobById(dispatch, id, { getApplicants: true })
            .then(response => {
                if (response.success) {
                    setJobDetails(response.job || {});
                    setApplications(response.applications || []);
                } else {
                    setError(response.message || "Failed to load job details");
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

    const handleStatusChange = (newStatus) => {
        setLoading(true);
        updateJob(id, { status: newStatus })
            .then(() => initialFetch())
            .catch(err => {
                setError(err.message);
                setLoading(false);
            });
    };

    const getJobOptions = () => {
        const jobOptions = [];

        if (jobDetails.status === "draft") {
            jobOptions.push({
                id: 2,
                label: "Publish Job",
                icon: <AiOutlineEye size={16} />,
                onClick: () => handleStatusChange("published"), 
            });
        }

        if (jobDetails.status === "published") {
            jobOptions.push({
                id: 3,
                label: "Close Job",
                icon: <AiOutlineCloseCircle size={16} />,
                onClick: () => handleStatusChange("closed"), 
            });
        }

        if (jobDetails.status === "closed") {
            jobOptions.push({
                id: 4,
                label: "Reopen Job",
                icon: <AiOutlineCheck size={16} />,
                onClick: () => handleStatusChange("published"), 
            });
        }
        
        return jobOptions;
    };

    const renderStatusBadge = () => {
        const statusMap = {
            published: { color: "bg-green-100 text-green-800", icon: <AiOutlineEye className="mr-1" /> },
            draft: { color: "bg-yellow-100 text-yellow-800", icon: <AiOutlineEyeInvisible className="mr-1" /> },
            closed: { color: "bg-red-100 text-red-800", icon: <AiOutlineCloseCircle className="mr-1" /> }
        };

        const statusConfig = statusMap[jobDetails.status] || { color: "bg-gray-100 text-gray-800" };

        return (
            <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${statusConfig.color}`}>
                {statusConfig.icon}
                {jobDetails.status?.toUpperCase() || "UNKNOWN"}
            </span>
        );
    };

    const renderJobTypeBadge = () => {
        const typeMap = {
            "full-time": { color: "bg-purple-100 text-purple-800", label: "Full-time" },
            "part-time": { color: "bg-indigo-100 text-indigo-800", label: "Part-time" },
            "contract": { color: "bg-orange-100 text-orange-800", label: "Contract" },
            "internship": { color: "bg-green-100 text-green-800", label: "Internship" },
            "remote": { color: "bg-teal-100 text-teal-800", label: "Remote" }
        };

        const typeConfig = typeMap[jobDetails.jobType] || { color: "bg-gray-100 text-gray-800", label: jobDetails.jobType };

        return (
            <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${typeConfig.color}`}>
                {typeConfig.label}
            </span>
        );
    };

    const renderAboutSection = () => {
        const detailItems = [
            {
                icon: <HiOutlineLocationMarker className="text-teal-500" size={18} />,
                name: "Location",
                value: jobDetails.location || "Not specified",
                condition: true
            },
            {
                icon: <BsCalendar className="text-teal-500" size={18} />,
                name: "Posted Date",
                value: jobDetails.createdAt ? new Date(jobDetails.createdAt).toLocaleDateString() : "Not specified",
                condition: true
            },
            {
                icon: <BsCalendar className="text-teal-500" size={18} />,
                name: "Deadline",
                value: jobDetails.deadline ? new Date(jobDetails.deadline).toLocaleDateString() : "Not specified",
                condition: true
            },
            {
                icon: <BsCurrencyDollar className="text-teal-500" size={18} />,
                name: "Salary",
                value: jobDetails.salary?.amount ? 
                    `${jobDetails.salary.amount.toLocaleString()} ${jobDetails.salary.currency || 'PKR'}` : 
                    "Negotiable",
                condition: true
            },
            {
                icon: <BsPerson className="text-teal-500" size={18} />,
                name: "Applications",
                value: jobDetails.applicationsCount || 0,
                condition: true
            },
            {
                icon: <HiOutlineDocumentText className="text-teal-500" size={18} />,
                name: "Category",
                value: jobDetails.category || "Not specified",
                condition: true
            }
        ];

        return (
            <div className="w-full mx-auto my-5">
                <div className="mb-6">
                    <h3 className="text-lg font-semibold text-gray-700 mb-2">Job Name</h3>
                    <p className="text-gray-600">
                        {jobDetails.name || "No name provided for this job."}
                    </p>
                </div>
                <div className="mb-6">
                    <h3 className="text-lg font-semibold text-gray-700 mb-2">Job Description</h3>
                    <p className="text-gray-600">
                        {jobDetails.description || "No description provided for this job."}
                    </p>
                </div>

                <div className="mb-6">
                    <h3 className="text-lg font-semibold text-gray-700 mb-2">Requirements</h3>
                    <ul className="list-disc list-inside text-gray-600 space-y-1">
                        {jobDetails.requirements?.map((req, i) => (
                            <li key={i}>{req}</li>
                        ))}
                    </ul>
                </div>

                <div className="mb-6">
                    <h3 className="text-lg font-semibold text-gray-700 mb-2">Required Skills</h3>
                    <div className="flex flex-wrap gap-2">
                        {jobDetails.skillsRequired?.map((skill, i) => (
                            <span key={i} className="px-2.5 py-0.5 rounded-full bg-gray-100 text-gray-800 text-sm">
                                {skill}
                            </span>
                        ))}
                    </div>
                </div>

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

    const renderCompanySection = () => {
        if (!jobDetails.company) return null;

        return (
            <div className="bg-gray-50 p-6 rounded-lg">
                <div onClick={() => navigate(`/dashboard/admin/company/${jobDetails.company?.id}`)} className="flex items-center gap-4 mb-4 cursor-pointer">
                    {jobDetails.company.image ? (
                        <img 
                            src={jobDetails.company.image}
                            className="h-16 w-16 rounded-full object-cover border-2 border-white shadow"
                            alt="Company Logo"
                        />
                    ) : (
                        <>
                            {jobDetails.project.image ? (
                                <img 
                                    src={jobDetails.project.image}
                                    className="h-16 w-16 rounded-full bg-teal-100 flex items-center justify-center text-teal-800 font-bold text-2xl" 
                                    alt="Project"
                                    onError={(e) => {
                                        e.target.onerror = null;
                                        e.target.src = "https://cdn-icons-png.flaticon.com/512/10446/10446694.png";
                                    }}
                                />
                            ) : (
                                <div className="h-16 w-16 rounded-full bg-teal-100 flex items-center justify-center text-teal-800 font-bold text-2xl">
                                    {jobDetails.project.name?.charAt(0)?.toUpperCase() || "P"}
                                </div>
                            )}
                        </>
                    )}
                    <div>
                        <h3 className="text-lg font-semibold text-gray-800">{jobDetails.project.name}</h3>
                        <p className="text-gray-500 text-sm">Project</p>
                    </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <div className="flex items-center gap-2">
                        <BsGlobe className="text-gray-400" size={16} />
                        <p className="text-sm text-gray-600">{jobDetails.company.name || "Not specified"}</p>
                    </div>
                    <div className="flex items-center gap-2">
                        <HiOutlineLocationMarker className="text-gray-400" size={16} />
                        <p className="text-sm text-gray-600">{jobDetails.project.address || "Not specified"}</p>
                    </div>
                </div>
            </div>
        );
    };

    const renderApplicationCard = (application) => {
        const statusColors = {
            pending: 'bg-gray-100 text-gray-800',
            reviewed: 'bg-blue-100 text-blue-800',
            rejected: 'bg-red-100 text-red-800',
            shortlisted: 'bg-yellow-100 text-yellow-800',
            hired: 'bg-green-100 text-green-800'
        };

        return (
            <div className="p-4 border border-gray-200 rounded-lg hover:shadow-sm transition-all">
                <div className="flex items-center gap-3 mb-3">
                    {application.user.image ? (
                        <img 
                            src={application.user.image}
                            className="h-10 w-10 rounded-full object-cover"
                            alt="Applicant"
                        />
                    ) : (
                        <div className="h-10 w-10 rounded-full bg-teal-100 flex items-center justify-center text-teal-800 font-bold">
                            {application.user.name?.charAt(0)}
                        </div>
                    )}
                    <div>
                        <h4 className="font-medium text-gray-800">
                            {application.user.name}
                        </h4>
                        <p className="text-sm text-gray-500">{application.user.email}</p>
                    </div>
                </div>
                
                <div className="flex justify-between items-center mb-3">
                    <span className={`px-2.5 py-0.5 rounded-full text-xs ${statusColors[application.status] || 'bg-gray-100 text-gray-800'}`}>
                        {application.status}
                    </span>
                    <span className="text-xs text-gray-500">
                        Applied: {new Date(application.createdAt).toLocaleDateString()}
                    </span>
                </div>

                {application.coverLetter && (
                    <div className="mb-3">
                        <h5 className="text-sm font-medium text-gray-700 mb-1">Cover Letter</h5>
                        <p className="text-sm text-gray-600 line-clamp-3">
                            {application.coverLetter}
                        </p>
                    </div>
                )}

                <div className="flex justify-between items-center">
                    <button className="text-sm text-teal-600 hover:underline">
                        View Resume
                    </button>
                    <div className="flex gap-2">
                        <button className="p-1.5 rounded-md bg-gray-100 hover:bg-gray-200">
                            <AiOutlineMore className="text-gray-600" />
                        </button>
                    </div>
                </div>
            </div>
        );
    };

    const renderApplicationsSection = () => {
        if (!showApplications) return null;

        if (applications.length === 0) {
            return (
                <div className="p-6 bg-gray-50 rounded-lg text-center">
                    <BsPerson className="mx-auto text-gray-400 text-3xl mb-2" />
                    <h4 className="text-lg font-medium text-gray-600">No Applications Yet</h4>
                    <p className="text-gray-500">This job hasn't received any applications yet.</p>
                </div>
            );
        }

        return (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {applications.map(application => (
                    renderApplicationCard(application)
                ))}
            </div>
        );
    };

    useEffect(() => {
        initialFetch();
    }, [dispatch, id]);

    if (loading && Object.keys(jobDetails).length === 0) {
        return (
            <div className="p-4 md:p-8 bg-teal-50 min-h-screen">
                <div className="bg-white rounded-xl shadow-lg overflow-hidden animate-pulse">
                    <div className="h-48 md:h-60 w-full bg-gray-200"></div>
                    
                    <div className="relative px-4 md:px-6 -mt-28 mb-8 flex flex-col md:flex-row justify-between items-center gap-4">
                        <div className="order-2 md:order-1 flex flex-col items-start md:w-1/4 space-y-2">
                            <div className="h-8 w-24 bg-gray-200 rounded-full"></div>
                            <div className="h-6 w-32 bg-gray-200 rounded"></div>
                        </div>

                        <div className="order-1 md:order-2 flex flex-col items-center -mt-16 md:mt-0">
                            <div className="h-28 w-28 md:h-36 md:w-36 rounded-2xl border-4 border-white bg-gray-200 shadow-lg"></div>
                            <div className="h-6 w-48 bg-gray-200 rounded mt-3"></div>
                        </div>

                        <div className="order-3 md:w-1/4 flex flex-col items-end -mt-12 space-y-2">
                            <div className="h-6 w-40 bg-gray-200 rounded"></div>
                            <div className="h-6 w-32 bg-gray-200 rounded"></div>
                        </div>
                    </div>

                    <div className="px-4 md:px-6 space-y-6 pb-8">
                        <div className="h-8 w-48 bg-gray-200 rounded"></div>
                        <div className="space-y-2">
                            <div className="h-4 w-full bg-gray-200 rounded"></div>
                            <div className="h-4 w-5/6 bg-gray-200 rounded"></div>
                            <div className="h-4 w-2/3 bg-gray-200 rounded"></div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {[...Array(6)].map((_, i) => (
                                <div key={i} className="h-20 bg-gray-100 rounded-lg"></div>
                            ))}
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
                        <Dropdown options={getJobOptions()} left>
                            <button className="text-white hover:bg-white/10 p-2 rounded-full transition-colors">
                                <AiOutlineMore size={24} />
                            </button>
                        </Dropdown>
                    </div>
                </div>
                
                <div className="relative px-4 md:px-6 -mt-28 mb-8 flex flex-col md:flex-row justify-between items-center gap-4 text-white">
                    <div className="order-2 md:order-1 flex flex-col items-start -mt-12 md:w-1/4">
                        <div className="flex gap-2 mb-2">
                            {renderStatusBadge()}
                            {renderJobTypeBadge()}
                        </div>
                        <div className="text-sm text-white/90">
                            Posted: {jobDetails.createdAt ? new Date(jobDetails.createdAt).toLocaleDateString() : "N/A"}
                        </div>
                    </div>

                    <div className="order-1 md:order-2 flex flex-col items-center -mt-16 md:mt-0">
                         <div className="relative">
                            {jobDetails.company.image ? (
                                <img 
                                    src={jobDetails.company.image}
                                    className="h-28 w-28 md:h-36 md:w-36 rounded-2xl border-4 border-white object-cover shadow-lg bg-teal-500/50" 
                                    alt="Project"
                                    onError={(e) => {
                                        e.target.onerror = null;
                                        e.target.src = "https://cdn-icons-png.flaticon.com/512/10446/10446694.png";
                                    }}
                                />
                            ) : (
                                <div className="h-28 w-28 md:h-36 md:w-36 rounded-2xl border-4 border-white shadow-lg bg-teal-500/90 flex items-center justify-center text-5xl md:text-6xl font-bold">
                                    {jobDetails.company.name?.charAt(0)?.toUpperCase() || "P"}
                                </div>
                            )}
                        </div>
                        <h1 className="mt-3 text-2xl md:text-3xl font-bold text-center text-teal-800 drop-shadow-md max-w-xs md:max-w-md truncate">
                            {jobDetails.company.name || "Job Title"}
                        </h1>
                    </div>

                    <div className="order-3 md:w-1/4 flex flex-col items-end -mt-12">
                        <div className="flex flex-col gap-2 text-sm rounded-lg p-3">
                            <div className="flex items-center gap-2">
                                <HiOutlineLocationMarker size={16} className="flex-shrink-0" />
                                <span className="truncate max-w-[180px]">{jobDetails.location || "No location"}</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <BsCurrencyDollar size={16} className="flex-shrink-0" />
                                <span>
                                    {jobDetails.salary?.amount ? 
                                        `${jobDetails.salary.amount.toLocaleString()} ${jobDetails.salary.currency}` : 
                                        "Negotiable"}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="px-4 md:px-6">
                    <div className="flex items-center gap-2 bg-gray-100 px-4 py-2 rounded-t-lg">
                        <BsBriefcase className="text-teal-600" />
                        <h2 className="font-semibold text-gray-700">Job Details</h2>
                    </div>
                    <div className="px-4 pb-6">
                        {renderAboutSection()}
                    </div>
                </div>

                <div className="px-4 md:px-6 pb-6">
                    <div className="flex items-center gap-2 bg-gray-100 px-4 py-2 rounded-t-lg">
                        <BsBuildings className="text-teal-600" />
                        <h2 className="font-semibold text-gray-700">Company Information</h2>
                    </div>
                    <div className="px-4 py-6">
                        {renderCompanySection()}
                    </div>
                </div>

                <div className="px-4 md:px-6 pb-8">
                    <div className="flex items-center justify-between bg-gray-100 px-4 py-2 rounded-t-lg">
                        <div className="flex items-center gap-2">
                            <BsPerson className="text-teal-600" />
                            <h2 className="font-semibold text-gray-700">Applications ({applications.length})</h2>
                        </div>
                        <button 
                            onClick={() => setShowApplications(!showApplications)}
                            className="text-sm text-teal-600 hover:text-teal-800"
                        >
                            {showApplications ? 'Hide' : 'Show'}
                        </button>
                    </div>
                    <div className="px-4 py-6">
                        {renderApplicationsSection()}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminJobDetail;