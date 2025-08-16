import { useNavigate, useParams } from "react-router-dom";
import Image from "../../../../../assets/profile-bg-image/bg.jpg";
import { getProductById } from "../../../../../api/productAPIs";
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
  AiOutlineShop,
  AiOutlineGlobal
} from "react-icons/ai";
import { 
  BsBuildings, 
  BsGlobe, 
  BsCalendar, 
  BsTag,
  BsCurrencyDollar
} from "react-icons/bs";
import { 
  HiOutlineLocationMarker,
  HiOutlineDocumentText
} from "react-icons/hi";
import Dropdown from "../../../../../components/general/Dropdown";

const AdminProductDetail = () => {
    const { id } = useParams();
    const dispatch = useDispatch();
    const [productDetails, setProductDetails] = useState({});
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const navigate = useNavigate();

    const initialFetch = () => {
        setLoading(true);
        setError(null);
        getProductById(dispatch, id)
            .then(response => {
                if (response.success) {
                    setProductDetails(response.product || {});
                } else {
                    setError(response.message || "Failed to load product details");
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

    const handleApproveProduct = () => {
        setLoading(true);
    };

    const getProductOptions = () => {
        const productOptions = [{
            id: 1,
            label: "Update Details",
            icon: <AiOutlineTool size={16} />,
            onClick: () => navigate(`/dashboard/admin/product/${id}/update`), 
        }];

        if (productDetails.status !== "approved") {
            productOptions.push({
                id: 2,
                label: "Approve Product",
                icon: <AiOutlineCheck size={16} />,
                onClick: handleApproveProduct, 
            });
        }

        if (productDetails.status === "approved") {
            productOptions.push({
                id: 3,
                label: "Revoke Approval",
                icon: <AiOutlineWarning size={16} />,
                onClick: () => {
                    if (window.confirm("Are you sure you want to revoke this product's approval?")) {
                        // updateProduct(productDetails._id, { status: 'pending' })
                        //     .then(() => initialFetch());
                    }
                },
            });
        }
        
        return productOptions;
    };

    const renderStatusBadge = () => {
        const statusMap = {
            approved: { color: "bg-green-100 text-green-800", icon: <AiOutlineSafety className="mr-1" /> },
            pending: { color: "bg-yellow-100 text-yellow-800", icon: <AiOutlineClockCircle className="mr-1" /> },
            rejected: { color: "bg-red-100 text-red-800", icon: <AiOutlineCloseCircle className="mr-1" /> }
        };

        const statusConfig = statusMap[productDetails.status] || { color: "bg-gray-100 text-gray-800" };

        return (
            <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${statusConfig.color}`}>
                {statusConfig.icon}
                {productDetails.status?.toUpperCase() || "UNKNOWN"}
            </span>
        );
    };

    const renderAboutSection = () => {
        const detailItems = [
            {
                icon: <AiOutlineShop className="text-teal-500" size={18} />,
                name: "Company",
                value: productDetails.company || "Not specified",
                condition: true
            },
            {
                icon: <AiOutlineGlobal className="text-teal-500" size={18} />,
                name: "Website",
                value: productDetails.website ? (
                    <a href={productDetails.website} target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline">
                        {productDetails.website}
                    </a>
                ) : "Not specified",
                condition: true
            },
            {
                icon: <HiOutlineLocationMarker className="text-teal-500" size={18} />,
                name: "Address",
                value: productDetails.address || "Not specified",
                condition: true
            },
            {
                icon: <HiOutlineDocumentText className="text-teal-500" size={18} />,
                name: "Quality",
                value: productDetails.quality || "Not specified",
                condition: true
            },
            {
                icon: <BsTag className="text-teal-500" size={18} />,
                name: "Category",
                value: productDetails.category || "Not specified",
                condition: true
            },
            {
                icon: <BsTag className="text-teal-500" size={18} />,
                name: "Tags",
                value: productDetails.tags?.join(", ") || "No tags specified",
                condition: productDetails.tags?.length > 0
            }
        ];

        return (
            <div className="w-full mx-auto my-5">
                <div className="mb-6">
                    <h3 className="text-lg font-semibold text-gray-700 mb-2">Product Description</h3>
                    <p className="text-gray-600">
                        {productDetails.description || "No description provided for this product."}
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

    useEffect(() => {
        initialFetch();
    }, [dispatch, id]);

    if (loading && Object.keys(productDetails).length === 0) {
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
                        <Dropdown options={getProductOptions()} left>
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
                        </div>
                        <div className="text-sm text-white/90">
                            Created: {productDetails.createdAt ? new Date(productDetails.createdAt).toLocaleDateString() : "N/A"}
                        </div>
                    </div>

                    <div className="order-1 md:order-2 flex flex-col items-center -mt-16 md:mt-0">
                        <div className="relative">
                            {productDetails.image ? (
                                <img 
                                    src={productDetails.image}
                                    className="h-28 w-28 md:h-36 md:w-36 rounded-2xl border-4 border-white object-cover shadow-lg bg-teal-500/50" 
                                    alt="Product"
                                    onError={(e) => {
                                        e.target.onerror = null;
                                        e.target.src = "https://cdn-icons-png.flaticon.com/512/10446/10446694.png";
                                    }}
                                />
                            ) : (
                                <div className="h-28 w-28 md:h-36 md:w-36 rounded-2xl border-4 border-white shadow-lg bg-teal-500/90 flex items-center justify-center text-5xl md:text-6xl font-bold">
                                    {productDetails.name?.charAt(0)?.toUpperCase() || "P"}
                                </div>
                            )}
                        </div>
                        <h1 className="mt-3 text-2xl md:text-3xl font-bold text-center text-teal-800 drop-shadow-md max-w-xs md:max-w-md truncate">
                            {productDetails.name || "Product Name"}
                        </h1>
                    </div>

                    <div className="order-3 md:w-1/4 flex flex-col items-end -mt-12">
                        <div className="flex flex-col gap-2 text-sm rounded-lg p-3">
                            <div className="flex items-center gap-2">
                                <BsTag size={16} className="flex-shrink-0" />
                                <span className="truncate max-w-[180px]">{productDetails.category || "No category specified"}</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <HiOutlineDocumentText size={16} className="flex-shrink-0" />
                                <span>Quality: {productDetails.quality || "Not specified"}</span>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="px-4 md:px-6">
                    <div className="flex items-center gap-2 bg-gray-100 px-4 py-2 rounded-t-lg">
                        <AiOutlineShop className="text-teal-600" />
                        <h2 className="font-semibold text-gray-700">Product Details</h2>
                    </div>
                    <div className="px-4 pb-6">
                        {renderAboutSection()}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminProductDetail;