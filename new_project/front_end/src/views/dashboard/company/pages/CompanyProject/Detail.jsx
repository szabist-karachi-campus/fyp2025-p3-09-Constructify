import { useNavigate, useParams } from "react-router-dom";
import Image from "../../../../../assets/profile-bg-image/bg.jpg";
import { getProjectById, updateProject } from "../../../../../api/projectAPIs";
import { useDispatch } from "react-redux";
import { useEffect, useState } from "react";
import { 
  AiOutlineCheck, 
  AiOutlineMore, 
  AiOutlineSafety, 
  AiOutlineTool,
  AiOutlineClockCircle,
  AiOutlineCloseCircle,
  AiOutlineWarning,
  AiOutlineShopping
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
import { CiLocationOn } from "react-icons/ci";
import Dropdown from "../../../../../components/general/Dropdown";
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L, { icon } from 'leaflet';
import 'leaflet/dist/leaflet.css';
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';
import Swal from 'sweetalert2';

const CompanyProjectDetail = () => {
    const { id } = useParams();
    const dispatch = useDispatch();
    const [projectDetails, setProjectDetails] = useState({});
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const navigate = useNavigate();

    const initialFetch = () => {
        setLoading(true);
        setError(null);
        getProjectById(dispatch, id)
            .then(response => {
                if (response.success) {
                    setProjectDetails(response.project || {});
                } else {
                    setError(response.message || "Failed to load project details");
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

    const toggleSaleStatus = async () => {
        const isCurrentlyOnSale = projectDetails.ownershipStatus === "on_sell";
        const action = isCurrentlyOnSale ? "remove from sale" : "put on sale";
        
        const result = await Swal.fire({
            title: `${isCurrentlyOnSale ? 'Remove From Sale?' : 'Put Project On Sale?'}`,
            text: isCurrentlyOnSale 
                ? "This will make the project unavailable for sale to other companies."
                : "This will make the project available for sale to other companies.",
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '#3085d6',
            cancelButtonColor: '#d33',
            confirmButtonText: `Yes, ${action}!`,
            cancelButtonText: 'Cancel',
            reverseButtons: true
        });

        if (result.isConfirmed) {
            try {
                const newStatus = isCurrentlyOnSale ? "owned" : "on_sell";
                const response = await updateProject(id, { ownershipStatus: newStatus });
                
                if (response.success) {
                    await Swal.fire(
                        'Success!',
                        `Project has been ${action}d successfully.`,
                        'success'
                    );
                    initialFetch();
                } else {
                    throw new Error(response.message || `Failed to ${action} project`);
                }
            } catch (error) {
                Swal.fire(
                    'Error!',
                    error.message || `Something went wrong while trying to ${action} the project`,
                    'error'
                );
            }
        }
    };

    const getProjectOptions = () => {
        const projectOptions = [
            {
                id: 1,
                label: "Update Details",
                icon: <AiOutlineTool size={16} />,
                onClick: () => navigate(`/dashboard/company/project/${id}/update`), 
            },
            {
                id: 2,
                label: projectDetails.ownershipStatus === "on_sell" ? "Remove From Sale" : "Put On Sale",
                icon: <AiOutlineShopping />,
                onClick: toggleSaleStatus, 
            }
        ];
        
        return projectOptions;
    };

    delete L.Icon.Default.prototype._getIconUrl;
    L.Icon.Default.mergeOptions({
        iconRetinaUrl: markerIcon2x,
        iconUrl: markerIcon,
        shadowUrl: markerShadow,
    });

    const renderStatusBadge = () => {
        const statusMap = {
            approved: { color: "bg-green-100 text-green-800", icon: <AiOutlineSafety className="mr-1" /> },
            pending: { color: "bg-yellow-100 text-yellow-800", icon: <AiOutlineClockCircle className="mr-1" /> },
            rejected: { color: "bg-red-100 text-red-800", icon: <AiOutlineCloseCircle className="mr-1" /> },
            on_sell: { color: "bg-purple-100 text-purple-800", icon: <AiOutlineShopping className="mr-1" /> }
        };

        const statusConfig = statusMap[projectDetails.approvalStatus] || { color: "bg-gray-100 text-gray-800" };

        return (
            <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${statusConfig.color}`}>
                {statusConfig.icon}
                {projectDetails.approvalStatus?.toUpperCase() || "UNKNOWN"}
            </span>
        );
    };

    const renderCompletionStatus = () => {
        const statusMap = {
            not_started: { color: "bg-gray-100 text-gray-800", label: "NOT STARTED" },
            in_progress: { color: "bg-blue-100 text-blue-800", label: "IN PROGRESS" },
            completed: { color: "bg-green-100 text-green-800", label: "COMPLETED" }
        };

        const statusConfig = statusMap[projectDetails.completionStatus] || { color: "bg-gray-100 text-gray-800", label: "UNKNOWN" };

        return (
            <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${statusConfig.color}`}>
                {statusConfig.label}
            </span>
        );
    };

    const renderAboutSection = () => {
        const detailItems = [
            {
                icon: <HiOutlineLocationMarker className="text-teal-500" size={18} />,
                name: "Address",
                value: projectDetails.address || "Not specified",
                condition: true
            },
            {
                icon: <BsCalendar className="text-teal-500" size={18} />,
                name: "Start Date",
                value: projectDetails.startDate ? new Date(projectDetails.startDate).toLocaleDateString() : "Not specified",
                condition: true
            },
            {
                icon: <BsCalendar className="text-teal-500" size={18} />,
                name: "Estimated Completion",
                value: projectDetails.estimatedCompletionDate ? new Date(projectDetails.estimatedCompletionDate).toLocaleDateString() : "Not specified",
                condition: true
            },
            {
                icon: <BsCurrencyDollar className="text-teal-500" size={18} />,
                name: "Estimated Cost",
                value: projectDetails.estimatedCost ? `$${projectDetails.estimatedCost.toLocaleString()}` : "Not specified",
                condition: true
            },
            {
                icon: <HiOutlineUserGroup className="text-teal-500" size={18} />,
                name: "Labor Count",
                value: projectDetails.laborCount || 0,
                condition: true
            },
            {
                icon: <BsBoxSeam className="text-teal-500" size={18} />,
                name: "Material Needs",
                value: projectDetails.materialNeeds || 0,
                condition: true
            },
            {
                icon: <BsTools className="text-teal-500" size={18} />,
                name: "Active Jobs",
                value: projectDetails.activeJobs || 0,
                condition: true
            },
            {
                icon: <BsBuildings className="text-teal-500" size={18} />,
                name: "Ownership Status",
                value: projectDetails.ownershipStatus ? projectDetails.ownershipStatus.replace('_', ' ') : "Not specified",
                condition: true
            },
            {
                icon: <BsGlobe className="text-teal-500" size={18} />,
                name: "Location Coordinates",
                value: projectDetails.latitude && projectDetails.longitude ? 
                    `${projectDetails.latitude.toFixed(4)}, ${projectDetails.longitude.toFixed(4)}` : 
                    "Not specified",
                condition: true
            }
        ];

        return (
            <div className="w-full mx-auto my-5">
                <div className="mb-6">
                    <h3 className="text-lg font-semibold text-gray-700 mb-2">Project Description</h3>
                    <p className="text-gray-600">
                        {projectDetails.description || "No description provided for this project."}
                    </p>
                </div>

                {projectDetails.notes && (
                    <div className="mb-6 p-4 bg-yellow-50 border-l-4 border-yellow-400">
                        <h3 className="text-lg font-semibold text-gray-700 mb-2">Special Notes</h3>
                        <p className="text-gray-600">{projectDetails.notes}</p>
                    </div>
                )}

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

    useEffect(() => {
        initialFetch();
    }, [dispatch, id]);

    if (loading && Object.keys(projectDetails).length === 0) {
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

                        <div className="h-64 bg-gray-200 rounded-lg"></div>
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
                        <Dropdown options={getProjectOptions()} left>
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
                            {renderCompletionStatus()}
                        </div>
                        <div className="text-sm text-white/90">
                            Created: {projectDetails.createdAt ? new Date(projectDetails.createdAt).toLocaleDateString() : "N/A"}
                        </div>
                    </div>

                    <div className="order-1 md:order-2 flex flex-col items-center -mt-16 md:mt-0">
                        <div className="relative">
                            {projectDetails.image ? (
                                <img 
                                    src={projectDetails.image}
                                    className="h-28 w-28 md:h-36 md:w-36 rounded-2xl border-4 border-white object-cover shadow-lg bg-teal-500/50" 
                                    alt="Project"
                                    onError={(e) => {
                                        e.target.onerror = null;
                                        e.target.src = "https://cdn-icons-png.flaticon.com/512/10446/10446694.png";
                                    }}
                                />
                            ) : (
                                <div className="h-28 w-28 md:h-36 md:w-36 rounded-2xl border-4 border-white shadow-lg bg-teal-500/90 flex items-center justify-center text-5xl md:text-6xl font-bold">
                                    {projectDetails.name?.charAt(0)?.toUpperCase() || "P"}
                                </div>
                            )}
                        </div>
                        <h1 className="mt-3 text-2xl md:text-3xl font-bold text-center text-teal-800 drop-shadow-md max-w-xs md:max-w-md truncate">
                            {projectDetails.name || "Project Name"}
                        </h1>
                    </div>

                    <div className="order-3 md:w-1/4 flex flex-col items-end -mt-12">
                        <div className="flex flex-col gap-2 text-sm rounded-lg p-3">
                            <div className="flex items-center gap-2">
                                <BsBuildings size={16} className="flex-shrink-0" />
                                <span className="truncate max-w-[180px]">{projectDetails.type || "No type specified"}</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <BsCurrencyDollar size={16} className="flex-shrink-0" />
                                <span>Budget: ${projectDetails.budget?.toLocaleString() || "0"}</span>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="px-4 md:px-6">
                    <div className="flex items-center gap-2 bg-gray-100 px-4 py-2 rounded-t-lg">
                        <BsBuildings className="text-teal-600" />
                        <h2 className="font-semibold text-gray-700">Project Details</h2>
                    </div>
                    <div className="px-4 pb-6">
                        {renderAboutSection()}
                    </div>
                </div>

                <div className="px-4 md:px-6 pb-8">
                    <div className="flex items-center gap-2 bg-gray-100 px-4 py-2 rounded-t-lg">
                        <AiOutlineTool className="text-teal-600" />
                        <h2 className="font-semibold text-gray-700">Progress Tracking</h2>
                    </div>
                    <div className="px-4 pt-4">
                        <div className="mb-4">
                            <div className="flex justify-between text-sm text-gray-500 mb-1">
                                <span>Completion Progress</span>
                                <span>{projectDetails.progress || 0}%</span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-2.5">
                                <div 
                                    className={`h-2.5 rounded-full ${
                                        projectDetails.progress <= 25 ? 'bg-red-500' : 
                                        projectDetails.progress <= 75 ? 'bg-yellow-500' : 'bg-green-500'
                                    }`} 
                                    style={{ width: `${projectDetails.progress || 0}%` }}
                                ></div>
                            </div>
                        </div>
                    </div>
                </div>
                
                <div className="px-4 md:px-6 pb-8">
                    <div className="flex items-center gap-2 bg-gray-100 px-4 py-2 rounded-t-lg">
                        <CiLocationOn className="text-teal-600" />
                        <h2 className="font-semibold text-gray-700">Project Location</h2>
                    </div>
                    <div className="px-4 py-6 bg-gray-50 rounded-b-lg">
                        {projectDetails.latitude && projectDetails.longitude ? (
                            <MapContainer
                                center={[projectDetails.latitude, projectDetails.longitude]}
                                zoom={13}
                                scrollWheelZoom={false}
                                className="h-64 w-full rounded-lg z-0"
                            >
                                <TileLayer
                                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                                />
                                <Marker position={[projectDetails.latitude, projectDetails.longitude]}>
                                    <Popup>
                                        {projectDetails.name || "Project Location"}
                                    </Popup>
                                </Marker>
                            </MapContainer>
                        ) : (
                            <p className="text-gray-500">No valid coordinates provided to display the map.</p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CompanyProjectDetail;