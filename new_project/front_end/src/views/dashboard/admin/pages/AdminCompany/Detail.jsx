import { useNavigate, useParams } from "react-router-dom";
import Image from "../../../../../assets/profile-bg-image/bg.jpg";
import { getCompanyById, updateCompany } from "../../../../../api/companyAPIs";
import { useDispatch } from "react-redux";
import { useEffect, useState } from "react";
import { 
  AiOutlineCheck, 
  AiOutlineMore, 
  AiOutlineSafety, 
  AiOutlineTool,
  AiOutlineClockCircle,
  AiOutlineCloseCircle,
  AiOutlineWarning
} from "react-icons/ai";
import { 
  BsBuildings, 
  BsGlobe, 
  BsCalendar, 
  BsPerson,
  BsTools,
  BsCurrencyDollar,
  BsBoxSeam
} from "react-icons/bs";
import { 
  HiOutlineLocationMarker, 
  HiOutlinePhone,
  HiOutlineUserGroup
} from "react-icons/hi";
import Dropdown from "../../../../../components/general/Dropdown";

const AdminCompanyDetail = () => {
    const { id } = useParams();
    const dispatch = useDispatch();
    const [companyDetails, setCompanyDetails] = useState({});
    const [projectsDetails, setProjectsDetails] = useState([]);
    const [jobsDetails, setJobsDetails] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const navigate = useNavigate();

    const initialFetch = () => {
        setLoading(true);
        setError(null);
        getCompanyById(dispatch, id, { getProjects: true, getJobs: true })
            .then(response => {
                if (response.success) {
                    setCompanyDetails(response.company || {});
                    setProjectsDetails(response.projects || []);
                    setJobsDetails(response.jobs || []);
                } else {
                    setError(response.message || "Failed to load company details");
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

    const handleApproveCompany = () => {
        setLoading(true);
        updateCompany(companyDetails.id, { status: 'approved' })
            .then(() => initialFetch())
            .catch(err => {
                setError("Failed to approve company");
                console.error("Approval Error:", err);
            });
    };

    const getCompanyOptions = () => {
        const companyOptions = [{
            id: 1,
            label: "Update Details",
            icon: <AiOutlineTool size={16} />,
            onClick: () => navigate(`/dashboard/admin/company/${companyDetails.id}/update`), 
        }];

        if (companyDetails.status !== "approved") {
            companyOptions.push({
                id: 2,
                label: "Approve Company",
                icon: <AiOutlineCheck size={16} />,
                onClick: handleApproveCompany, 
            });
        }

        if (companyDetails.status === "approved") {
            companyOptions.push({
                id: 3,
                label: "Revoke Access",
                icon: <AiOutlineWarning size={16} />,
                onClick: () => {
                    if (window.confirm("Are you sure you want to revoke this company's access?")) {
                        updateCompany(companyDetails.id, { status: 'pending' })
                            .then(() => initialFetch());
                    }
                },
            });
        }
        
        return companyOptions;
    };

    const renderStatusBadge = () => {
        const statusMap = {
            approved: { color: "bg-green-100 text-green-800", icon: <AiOutlineSafety className="mr-1" /> },
            pending: { color: "bg-yellow-100 text-yellow-800", icon: <AiOutlineClockCircle className="mr-1" /> },
            rejected: { color: "bg-red-100 text-red-800", icon: <AiOutlineCloseCircle className="mr-1" /> }
        };

        const statusConfig = statusMap[companyDetails.status] || { color: "bg-gray-100 text-gray-800" };

        return (
            <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${statusConfig.color}`}>
                {statusConfig.icon}
                {companyDetails.status?.toUpperCase() || "UNKNOWN"}
            </span>
        );
    };

    const renderAboutSection = () => {
        const detailItems = [
            {
                icon: <HiOutlineLocationMarker className="text-teal-500" size={18} />,
                name: "Address",
                value: companyDetails.address || "Not specified",
                condition: true
            },
            {
                icon: <HiOutlinePhone className="text-teal-500" size={18} />,
                name: "Phone",
                value: companyDetails.phone || "Not provided",
                condition: true
            },
            {
                icon: <BsGlobe className="text-teal-500" size={18} />,
                name: "Website",
                value: companyDetails.website ? (
                    <a 
                        href={companyDetails.website.startsWith('http') ? companyDetails.website : `https://${companyDetails.website}`} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-teal-600 hover:underline"
                    >
                        {companyDetails.website}
                    </a>
                ) : "Not provided",
                condition: true
            },
            {
                icon: <BsCalendar className="text-teal-500" size={18} />,
                name: "Established",
                value: companyDetails.establishedYear || "Year not specified",
                condition: true
            },
        ];

        return (
            <div className="w-full mx-auto my-5">
                <div className="mb-6">
                    <h3 className="text-lg font-semibold text-gray-700 mb-2">Company Description</h3>
                    <p className="text-gray-600">
                        {companyDetails.description || "No description provided by the company."}
                    </p>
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

    const renderProjectCard = (project) => {
        const progressColor = project.progress <= 25 ? 'bg-red-500' : 
                           project.progress <= 75 ? 'bg-yellow-500' : 'bg-green-500';

        return (
            <div onClick={() => navigate(`/dashboard/admin/project/${project.id}`)} className="p-4 rounded-lg border border-gray-200 hover:border-teal-300 transition-all">
                <div className="flex justify-between items-start mb-1">
                    <div className="flex items-center">
                        <div className="relative">
                            {project.image ? (
                                <img 
                                    src={project.image}
                                    className="h-8 w-8 rounded-full object-cover"
                                    alt={project.name}
                                    onError={(e) => {
                                        e.target.onerror = null;
                                        e.target.src = "https://cdn-icons-png.flaticon.com/512/10446/10446694.png";
                                    }}
                                />
                            ) : (
                                <div className="flex-shrink-0 h-8 w-8 rounded-full bg-teal-100 flex items-center justify-center text-teal-800 font-bold">
                                    {project.name?.charAt(0) || 'U'}
                                </div>
                            )}
                        </div>
                    </div>
                    <span className={`px-2.5 py-1 text-xs rounded-full ${
                        project.approvalStatus === 'approved' ? 'bg-green-100 text-green-800' :
                        project.approvalStatus === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-red-100 text-red-800'
                    }`}>
                        {project.approvalStatus}
                    </span>
                </div>
                <div className="flex justify-between items-start flex-col mb-3">
                    <h3 className="text-lg font-bold text-gray-800">{project.name}</h3>
                    <p className="text-gray-500 text-sm">{project.address}</p>
                </div>

                <div className="grid grid-cols-2 gap-3 mb-3">
                    <div className="flex items-center gap-2">
                        <BsTools className="text-gray-400" size={14} />
                        <div>
                            <p className="text-xs text-gray-500">Type</p>
                            <p className="text-sm font-medium capitalize">{project.type || 'N/A'}</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <BsCalendar className="text-gray-400" size={14} />
                        <div>
                            <p className="text-xs text-gray-500">Start Date</p>
                            <p className="text-sm font-medium">{project.formattedStartDate || 'Not started'}</p>
                        </div>
                    </div>
                </div>

                <div className="mb-4">
                    <div className="flex justify-between text-xs text-gray-500 mb-1">
                        <span>Progress</span>
                        <span>{project.progress}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                            className={`h-2 rounded-full ${progressColor}`} 
                            style={{ width: `${project.progress}%` }}
                        ></div>
                    </div>
                </div>

                <div className="grid grid-cols-4 gap-2 text-center">
                    <div className="p-2 bg-gray-50 rounded">
                        <HiOutlineUserGroup className="mx-auto text-gray-500" size={16} />
                        <p className="text-xs text-gray-500 mt-1">Labor</p>
                        <p className="text-sm font-bold">{project.laborCount || 0}</p>
                    </div>
                    <div className="p-2 bg-gray-50 rounded">
                        <BsCurrencyDollar className="mx-auto text-gray-500" size={16} />
                        <p className="text-xs text-gray-500 mt-1">Budget</p>
                        <p className="text-sm font-bold">${(project.estimatedCost || 0).toLocaleString()}</p>
                    </div>
                    <div className="p-2 bg-gray-50 rounded">
                        <AiOutlineTool className="mx-auto text-gray-500" size={16} />
                        <p className="text-xs text-gray-500 mt-1">Jobs</p>
                        <p className="text-sm font-bold">{project.activeJobs || 0}</p>
                    </div>
                    <div className="p-2 bg-gray-50 rounded">
                        <BsBoxSeam className="mx-auto text-gray-500" size={16} />
                        <p className="text-xs text-gray-500 mt-1">Materials</p>
                        <p className="text-sm font-bold">{project.materialNeeds || 0}</p>
                    </div>
                </div>
            </div>
        );
    };

    const renderJobCard = (job) => {
        const statusColors = {
            draft: 'bg-gray-100 text-gray-800',
            published: 'bg-blue-100 text-blue-800',
            closed: 'bg-red-100 text-red-800'
        };

        const typeColors = {
            "full-time": "bg-purple-100 text-purple-800",
            "part-time": "bg-indigo-100 text-indigo-800",
            "contract": "bg-orange-100 text-orange-800",
            "internship": "bg-green-100 text-green-800",
            "remote": "bg-teal-100 text-teal-800"
        };

        return (
            <div onClick={() => navigate(`/dashboard/admin/job/${job.id}`)} className="p-4 rounded-lg border border-gray-200 hover:border-teal-300 transition-all">
                <div className="flex justify-between items-start mb-3">
                    <div className="flex items-center">
                         <div className="relative">
                            {job.company.image ? (
                                <img 
                                    src={job.company.image}
                                    className="h-8 w-8 rounded-full object-cover"
                                    alt={job.company.name}
                                    onError={(e) => {
                                        e.target.onerror = null;
                                        e.target.src = "https://cdn-icons-png.flaticon.com/512/10446/10446694.png";
                                    }}
                                />
                            ) : (
                                <div className="flex-shrink-0 h-8 w-8 rounded-full bg-teal-100 flex items-center justify-center text-teal-800 font-bold">
                                    {job.company.name?.charAt(0) || 'U'}
                                </div>
                            )}
                        </div>
                    </div>
                    <span className={`px-2.5 py-1 text-xs rounded-full ${statusColors[job.status] || 'bg-gray-100 text-gray-800'}`}>
                        {job.status}
                    </span>
                </div>
                <div className="flex justify-between items-start flex-col mb-3">
                    <h3 className="text-lg font-bold text-gray-800">{job.name}</h3>
                    <p className="text-gray-500 text-sm">{job.location}</p>
                </div>

                <div className="grid grid-cols-2 gap-3 mb-3">
                    <div className="flex items-center gap-2">
                        <BsCurrencyDollar className="text-gray-400" size={14} />
                        <div>
                            <p className="text-xs text-gray-500">Salary</p>
                            <p className="text-sm font-medium">
                                {job.salary?.amount ? 
                                    `${job.salary.amount.toLocaleString()} ${job.salary.currency}` : 
                                    'Negotiable'}
                            </p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <BsCalendar className="text-gray-400" size={14} />
                        <div>
                            <p className="text-xs text-gray-500">Posted</p>
                            <p className="text-sm font-medium">{job.formattedCreatedAt || 'N/A'}</p>
                        </div>
                    </div>
                </div>

                <div className="mb-3">
                    <div className="flex items-center gap-2 mb-1">
                        <span className={`px-2 py-0.5 text-xs rounded-full ${typeColors[job.jobType] || 'bg-gray-100 text-gray-800'}`}>
                            {job.jobType}
                        </span>
                        <span className="text-xs text-gray-500">
                            {job.applicationsCount || 0} applications
                        </span>
                    </div>
                </div>

                <div className="mb-4">
                    <h4 className="text-sm font-medium text-gray-700 mb-1">Requirements</h4>
                    <ul className="text-sm text-gray-600 list-disc list-inside space-y-1">
                        {job.requirements?.slice(0, 3).map((req, i) => (
                            <li key={i}>{req}</li>
                        ))}
                        {job.requirements?.length > 3 && (
                            <li className="text-gray-500">+{job.requirements.length - 3} more</li>
                        )}
                    </ul>
                </div>

                <div className="flex justify-between items-center">
                    <span className="text-xs text-gray-500">
                        Deadline: {job.formattedDeadline || 'None'}
                    </span>
                    <button 
                        className="px-3 py-1 text-sm bg-teal-600 text-white rounded hover:bg-teal-700 transition-colors"
                        onClick={() => console.log('View job clicked', job.id)}
                    >
                        View
                    </button>
                </div>
            </div>
        );
    };

    const renderProjectsSection = () => {
        if (loading) {
            return (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-pulse">
                    {[...Array(3)].map((_, i) => (
                        <div key={i} className="p-4 rounded-lg border border-gray-200 h-64 bg-gray-100"></div>
                    ))}
                </div>
            );
        }

        if (error) {
            return (
                <div className="p-8 text-center bg-red-50 rounded-lg">
                    <AiOutlineWarning className="mx-auto text-red-500 text-4xl mb-3" />
                    <h4 className="text-lg font-medium text-red-700">Failed to load projects</h4>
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

        if (projectsDetails.length === 0) {
            return (
                <div className="p-8 text-center bg-gray-50 rounded-lg">
                    <BsTools className="mx-auto text-gray-400 text-4xl mb-3" />
                    <h4 className="text-lg font-medium text-gray-600">No Projects Found</h4>
                    <p className="text-gray-500">
                        {companyDetails.name || "This company"} currently has no active projects.
                    </p>
                </div>
            );
        }

        return (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {projectsDetails.map(project => renderProjectCard(project))}
            </div>
        );
    };

    const renderJobsSection = () => {
        if (loading) {
            return (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-pulse">
                    {[...Array(3)].map((_, i) => (
                        <div key={i} className="p-4 rounded-lg border border-gray-200 h-64 bg-gray-100"></div>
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

        if (jobsDetails.length === 0) {
            return (
                <div className="p-8 text-center bg-gray-50 rounded-lg">
                    <BsPerson className="mx-auto text-gray-400 text-4xl mb-3" />
                    <h4 className="text-lg font-medium text-gray-600">No Jobs Posted</h4>
                    <p className="text-gray-500">
                        {companyDetails.name || "This company"} currently has no active job postings.
                    </p>
                </div>
            );
        }

        return (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {jobsDetails.map(job => renderJobCard(job))}
            </div>
        );
    };

    useEffect(() => {
        initialFetch();
    }, [dispatch, id]);

    if (loading && Object.keys(companyDetails).length === 0) {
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
                        <Dropdown options={getCompanyOptions()} left>
                            <button className="text-white hover:bg-white/10 p-2 rounded-full transition-colors">
                                <AiOutlineMore size={24} />
                            </button>
                        </Dropdown>
                    </div>
                </div>
                
                <div className="relative px-4 md:px-6 -mt-28 mb-6 flex justify-center items-center gap-4">
                    <div className="relative">
                        {companyDetails.image ? (
                            <img 
                                src={companyDetails.image}
                                className="h-24 w-24 md:h-32 md:w-32 rounded-full border-4 border-white object-cover shadow-lg bg-teal-500/50" 
                                alt="Company Logo"
                                onError={(e) => {
                                    e.target.onerror = null;
                                    e.target.src = "https://cdn-icons-png.flaticon.com/512/10446/10446694.png";
                                }}
                            />
                        ) : (
                            <div className="h-24 w-24 md:h-32 md:w-32 rounded-full border-4 border-white shadow-lg bg-teal-500 text-white flex items-center justify-center text-4xl md:text-5xl font-bold">
                                {companyDetails.name?.charAt(0)?.toUpperCase() || "C"}
                            </div>
                        )}
                    </div>
                    
                    <div className="flex-1 text-white">
                        <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                            <div className="flex items-center gap-3">
                                <h1 className="text-xl md:text-2xl lg:text-3xl font-bold drop-shadow-md">
                                    {companyDetails.name || "Company Name"}
                                </h1>
                                {renderStatusBadge()}
                            </div>
                            <div className="text-sm md:text-base text-white/90 drop-shadow-md">
                                Joined: {companyDetails.formattedCreatedAt || "N/A"}
                            </div>
                        </div>
                        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2 text-sm">
                            <div className="flex items-center gap-2">
                                <HiOutlinePhone size={16} />
                                <span>{companyDetails.phone || "No phone number"}</span>
                            </div>
                            <a 
                                href={`mailto:${companyDetails.email}`} 
                                className="hover:underline"
                            >
                                {companyDetails.email || "No email"}
                            </a>
                        </div>
                    </div>
                </div>
                
                <div className="px-4 md:px-6">
                    <div className="flex items-center gap-2 bg-gray-100 px-4 py-2 rounded-t-lg">
                        <BsBuildings className="text-teal-600" />
                        <h2 className="font-semibold text-gray-700">Company Details</h2>
                    </div>
                    <div className="px-4 pb-6">
                        {renderAboutSection()}
                    </div>
                </div>

                <div className="px-4 md:px-6 pb-8">
                    <div className="flex items-center gap-2 bg-gray-100 px-4 py-2 rounded-t-lg">
                        <AiOutlineTool className="text-teal-600" />
                        <h2 className="font-semibold text-gray-700">Active Projects</h2>
                    </div>
                    <div className="px-4 pt-4">
                        {renderProjectsSection()}
                    </div>
                </div>

                <div className="px-4 md:px-6 pb-8">
                    <div className="flex items-center gap-2 bg-gray-100 px-4 py-2 rounded-t-lg">
                        <BsPerson className="text-teal-600" />
                        <h2 className="font-semibold text-gray-700">Active Jobs</h2>
                    </div>
                    <div className="px-4 pt-4">
                        {renderJobsSection()}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminCompanyDetail;