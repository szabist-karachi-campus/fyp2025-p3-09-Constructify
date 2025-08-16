import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { 
  AiOutlineSearch, 
  AiOutlineUser, 
  AiOutlineUserAdd,
  AiOutlineEye,
  AiOutlineDollar,
  AiOutlineClockCircle,
  AiOutlineHome,
  AiOutlineShoppingCart,
  AiOutlineStar,
  AiOutlineTag
} from "react-icons/ai";
import { BsBuilding, BsLightningCharge, BsGeoAlt, BsRulers } from "react-icons/bs";
import { FiPackage, FiLayers } from "react-icons/fi";
import axios from "axios";
import WebHeader from "../../../components/web/WebHeader";
import WebFooter from "../../../components/web/WebFooter";
import { humanizeTime } from "../../../helpers/timeFormat";
import { fetchPublicProducts } from "../../../api/productAPIs";

const Marketplace = () => {
  const filters = ["All", "Cement", "Steel", "Bricks", "Sand", "Tools", "Gravel", "Wood", "Paint", "Pipes"];
  const [products, setProducts] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");
  const [sortOption, setSortOption] = useState("newest");
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalProducts, setTotalProducts] = useState(0);
  const [expandedProduct, setExpandedProduct] = useState(null);
  const itemsPerPage = 10;

  useEffect(() => {
    const loadProducts = async () => {
      try {
        setLoading(true);
        const response = await fetchPublicProducts({
          search: searchTerm,
          tags: activeFilter !== 'All' ? activeFilter : undefined,
          sort: sortOption,
          page: currentPage,
          perPage: itemsPerPage
        });
        
        if (response && !response.error) {
          setProducts(response.products || []);
          setTotalProducts(response.total || 0);
        } else {
          console.error("Error loading products:", response.error);
          setProducts([]);
          setTotalProducts(0);
        }
      } catch (error) {
        console.error("Error loading products:", error);
        setProducts([]);
        setTotalProducts(0);
      } finally {
        setLoading(false);
      }
    };
    
    loadProducts();
  }, [searchTerm, activeFilter, sortOption, currentPage]);

  const formatPrice = (price) => {
    if (!price) return 'Price on request';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'PKR',
      maximumFractionDigits: 0
    }).format(price);
  };

  const calculateDiscountedPrice = (price, discount) => {
    if (!price || !discount) return null;
    return price * (1 - discount / 100);
  };

  const toggleProductExpand = (productId) => {
    setExpandedProduct(expandedProduct === productId ? null : productId);
  };

  const totalPages = Math.ceil(totalProducts / itemsPerPage);

  return (
    <div className="min-h-screen bg-gray-50">
      <WebHeader />

      {/* Hero Section */}
      <section className="bg-gradient-to-r from-teal-700 to-teal-900 text-white py-12">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl font-bold mb-4">Construction Materials Marketplace</h1>
          <p className="text-xl mb-8 max-w-2xl mx-auto">
            Find high-quality construction materials from trusted suppliers at competitive prices.
          </p>

          <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-lg p-2 flex flex-col md:flex-row">
            <div className="flex-grow relative">
              <AiOutlineSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 text-xl" />
              <input
                type="text"
                placeholder="Search products, companies, materials..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full pl-10 pr-4 py-3 text-gray-800 focus:outline-none rounded-lg md:rounded-r-none"
              />
            </div>
            <select
              value={sortOption}
              onChange={(e) => {
                setSortOption(e.target.value);
                setCurrentPage(1);
              }}
              className="bg-gray-100 border-l border-gray-200 text-gray-700 px-4 py-3 focus:outline-none rounded-lg md:rounded-l-none mt-2 md:mt-0 md:w-48"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="lowToHigh">Price: Low to High</option>
              <option value="highToLow">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
            </select>
          </div>
        </div>
      </section>

      <div className="container mx-auto px-4 py-8">
        <div className="bg-white rounded-lg shadow-sm p-4 mb-6 grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="flex items-center">
            <div className="bg-teal-100 p-3 rounded-full mr-3">
              <BsBuilding className="text-teal-600 text-xl" />
            </div>
            <div>
              <p className="text-gray-500 text-sm">Total Products</p>
              <p className="font-bold text-lg">{totalProducts}</p>
            </div>
          </div>
          <div className="flex items-center">
            <div className="bg-blue-100 p-3 rounded-full mr-3">
              <AiOutlineDollar className="text-blue-600 text-xl" />
            </div>
            <div>
              <p className="text-gray-500 text-sm">Total Value</p>
              <p className="font-bold text-lg">
                {products.reduce((sum, product) => sum + (product.price || 0), 0).toLocaleString('en-US', {
                  style: 'currency',
                  currency: 'PKR',
                  maximumFractionDigits: 0
                })}
              </p>
            </div>
          </div>
          <div className="flex items-center">
            <div className="bg-purple-100 p-3 rounded-full mr-3">
              <BsBuilding className="text-purple-600 text-xl" />
            </div>
            <div>
              <p className="text-gray-500 text-sm">Active Suppliers</p>
              <p className="font-bold text-lg">
                {[...new Set(products.map(product => product.company))].length}+
              </p>
            </div>
          </div>
          <div className="flex items-center">
            <div className="bg-orange-100 p-3 rounded-full mr-3">
              <AiOutlineStar className="text-orange-600 text-xl" />
            </div>
            <div>
              <p className="text-gray-500 text-sm">Average Rating</p>
              <p className="font-bold text-lg">
                {products.length > 0 
                  ? (products.reduce((sum, product) => sum + (product.ratings?.average || 0), 0) / products.length).toFixed(1)
                  : '0.0'}
              </p>
            </div>
          </div>
        </div>

        <div className="mb-8">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-bold text-gray-800">
              {activeFilter === 'All' ? 'All Products' : `${activeFilter} Products`}
              <span className="text-gray-500 text-lg ml-2">({totalProducts} found)</span>
            </h2>
            <div className="text-sm text-gray-500">
              Showing {Math.min((currentPage - 1) * itemsPerPage + 1, totalProducts)}-
              {Math.min(currentPage * itemsPerPage, totalProducts)} of {totalProducts}
            </div>
          </div>

          {/* Filters */}
          <div className="flex overflow-auto gap-2 mb-6 text-teal-900 font-semibold">
            {filters.map((filter, index) => (
              <button
                key={index}
                onClick={() => {
                  setActiveFilter(filter);
                  setCurrentPage(1);
                }}
                className={`px-4 py-2 rounded-full border transition duration-200 whitespace-nowrap ${
                  activeFilter === filter
                    ? "bg-teal-900 text-white ring-2 ring-teal-400"
                    : "border-teal-900 text-teal-900 hover:bg-teal-100"
                }`}
              >
                {filter}
              </button>
            ))}
          </div>

          {/* Product List */}
          {loading ? (
            <div className="flex justify-center items-center h-64">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-teal-900"></div>
            </div>
          ) : (
            <div className="space-y-4">
              {products.length > 0 ? (
                products.map((product) => {
                  const discountedPrice = calculateDiscountedPrice(product.price, product.discount);
                  
                  return (
                    <div 
                      key={product._id} 
                      className="bg-white rounded-xl shadow-md overflow-hidden border-l-4 border-teal-500 hover:shadow-lg transition-shadow"
                    >
                      <div className="p-6">
                        <div className="flex flex-col md:flex-row md:justify-between md:items-start">
                          <div className="flex items-start mb-4 md:mb-0">
                            <div className="w-16 h-16 rounded-lg bg-gray-200 flex items-center justify-center mr-4 overflow-hidden">
                              {product.image ? (
                                <img 
                                  src={product.image} 
                                  alt={product.name || 'Product image'}
                                  className="w-full h-full object-cover"
                                />
                              ) : product.mainImage ? (
                                <img 
                                  src={product.mainImage} 
                                  alt={product.name || 'Product image'}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <AiOutlineHome className="text-2xl text-gray-500" />
                              )}
                            </div>
                            <div>
                              <h3 className="text-xl font-bold text-gray-800 mr-2">
                                {product.name || 'Unnamed Product'}
                              </h3>
                              <p className="text-gray-600">
                                {product.company || 'Supplier not specified'}
                              </p>
                              <div className="flex flex-wrap items-center mt-1 text-sm text-gray-500">
                                <span className="flex items-center mr-3">
                                  <BsGeoAlt className="mr-1" /> 
                                  {product.address || 'Location not specified'}
                                </span>
                                <span className="flex items-center">
                                  <AiOutlineClockCircle className="mr-1" /> 
                                  Posted {product.createdAt ? humanizeTime(product.createdAt) : 'recently'}
                                </span>
                              </div>
                            </div>
                          </div>
                          <div className="flex flex-col items-end">
                            <div className="text-lg font-bold text-teal-700 mb-2">
                              {formatPrice(product.price)}
                              {product.discount > 0 && (
                                <>
                                  <span className="ml-2 text-sm line-through text-gray-500">
                                    {formatPrice(discountedPrice)}
                                  </span>
                                  <span className="ml-2 text-xs bg-red-100 text-red-800 px-2 py-1 rounded">
                                    {product.discount}% OFF
                                  </span>
                                </>
                              )}
                            </div>
                            <div className="flex items-center text-yellow-500">
                              <AiOutlineStar className="mr-1" />
                              <span className="text-gray-700 font-medium">
                                {product.ratings?.average?.toFixed(1) || '0.0'}
                              </span>
                              <span className="text-gray-500 text-sm ml-1">
                                ({product.ratings?.count || 0} reviews)
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="mt-4">
                          <p className="text-gray-700 mb-4 line-clamp-2">
                            {product.description || 'No description available'}
                          </p>

                          <div className="flex flex-wrap gap-2 mb-4">
                            {(Array.isArray(product.tags) ? product.tags : 
                              typeof product.tags === 'string' ? product.tags.split(',') : []
                            ).map((tag, idx) => (
                              <span
                                key={idx}
                                className="bg-gray-100 text-gray-800 px-3 py-1 rounded-full text-sm"
                              >
                                {tag.trim()}
                              </span>
                            ))}
                          </div>

                          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pt-4 border-t border-gray-100">
                            <div className="flex items-center space-x-4 text-sm text-gray-500 mb-2 sm:mb-0">
                              <div className="flex items-center">
                                <FiPackage className="mr-1" />
                                <span>{product.stock || 0} in stock ({product.unit || 'pcs'})</span>
                              </div>
                              <div className="flex items-center">
                                <AiOutlineEye className="mr-1" />
                                <span>{product.views || 0} views</span>
                              </div>
                              {product.featured && (
                                <div className="flex items-center bg-yellow-100 text-yellow-800 px-2 py-1 rounded">
                                  <BsLightningCharge className="mr-1" />
                                  <span>Featured</span>
                                </div>
                              )}
                            </div>
                            <div className="flex gap-2">
                              <button
                                onClick={() => toggleProductExpand(product._id)}
                                className="bg-teal-600 hover:bg-teal-700 text-white px-4 py-2 rounded-md transition-colors"
                              >
                                {expandedProduct === product._id ? 'Show Less' : 'View Details'}
                              </button>
                            </div>
                          </div>

                          {expandedProduct === product._id && (
                            <div className="mt-4 text-sm text-gray-700 space-y-2 animate-fadeIn">
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                  <p><span className="font-semibold">Category:</span> {product.category || 'Not specified'}</p>
                                  <p><span className="font-semibold">Sub-Category:</span> {product.subCategory || 'Not specified'}</p>
                                  <p><span className="font-semibold">Quality:</span> {product.quality || 'Not specified'}</p>
                                  <p><span className="font-semibold">Status:</span> 
                                    <span className={`ml-1 capitalize ${
                                      product.status === 'approved' ? 'text-green-600' : 
                                      product.status === 'pending' ? 'text-yellow-600' : 
                                      'text-red-600'
                                    }`}>
                                      {product.status || 'pending'}
                                    </span>
                                  </p>
                                </div>
                                <div>
                                  <p><span className="font-semibold">Price:</span> {formatPrice(product.price)}</p>
                                  {product.discount > 0 && (
                                    <p>
                                      <span className="font-semibold">Discounted Price:</span> {formatPrice(discountedPrice)}
                                      <span className="ml-2 text-red-600">({product.discount}% OFF)</span>
                                    </p>
                                  )}
                                  <p><span className="font-semibold">Stock:</span> {product.stock || 0} {product.unit || 'pcs'}</p>
                                  <p><span className="font-semibold">Vendor Email:</span> {product.vendorEmail || 'Not provided'}</p>
                                </div>
                              </div>

                              {product.specifications && (
                                <div className="mt-4">
                                  <h4 className="font-semibold mb-2">Specifications:</h4>
                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {product.specifications.color && (
                                      <p><span className="font-semibold">Color:</span> {product.specifications.color}</p>
                                    )}
                                    {product.specifications.material && (
                                      <p><span className="font-semibold">Material:</span> {product.specifications.material}</p>
                                    )}
                                    {product.specifications.weight && (
                                      <p><span className="font-semibold">Weight:</span> {product.specifications.weight}</p>
                                    )}
                                    {product.specifications.dimensions && (
                                      <div>
                                        <span className="font-semibold">Dimensions:</span>
                                        {product.specifications.dimensions.length && (
                                          <span className="ml-2">L: {product.specifications.dimensions.length}</span>
                                        )}
                                        {product.specifications.dimensions.width && (
                                          <span className="ml-2">W: {product.specifications.dimensions.width}</span>
                                        )}
                                        {product.specifications.dimensions.height && (
                                          <span className="ml-2">H: {product.specifications.dimensions.height}</span>
                                        )}
                                      </div>
                                    )}
                                  </div>
                                </div>
                              )}

                              <div className="mt-3">
                                <p className="font-semibold">Full Description:</p>
                                <p className="text-gray-600">
                                  {product.description || 'No detailed description available'}
                                </p>
                              </div>

                              <div className="flex flex-wrap gap-2 mt-4">
                                {product.website && (
                                  <a
                                    href={product.website.startsWith('http') ? product.website : `https://${product.website}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex items-center bg-blue-50 text-blue-700 hover:bg-blue-100 px-3 py-1 rounded text-sm"
                                  >
                                    <AiOutlineTag className="mr-1" />
                                    Visit Supplier Website
                                  </a>
                                )}
                                {product.vendorEmail && (
                                  <a
                                    href={`mailto:${product.vendorEmail}`}
                                    className="flex items-center bg-green-50 text-green-700 hover:bg-green-100 px-3 py-1 rounded text-sm"
                                  >
                                    <AiOutlineUser className="mr-1" />
                                    Contact Vendor
                                  </a>
                                )}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="bg-white rounded-xl shadow-sm p-8 text-center">
                  <div className="text-gray-400 mb-4">
                    <AiOutlineShoppingCart className="text-5xl mx-auto" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-700 mb-2">No products found</h3>
                  <p className="text-gray-500">
                    {searchTerm
                      ? `We couldn't find any products matching "${searchTerm}"`
                      : 'There are currently no products available in this category'}
                  </p>
                  {searchTerm && (
                    <button
                      onClick={() => setSearchTerm('')}
                      className="text-teal-600 hover:text-teal-800 mt-4"
                    >
                      Clear search and try again
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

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
      </div>

      <section className="bg-teal-800 text-white py-12">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to sell your construction materials?</h2>
          <p className="text-xl mb-8 max-w-2xl mx-auto">
            Join our marketplace to reach thousands of potential buyers and grow your business.
          </p>
          <div className="flex justify-center space-x-4">
            <Link
              to="/vendorregister"
              className="bg-white text-teal-800 hover:bg-gray-100 px-6 py-3 rounded-md font-medium transition-colors"
            >
              Register as Vendor
            </Link>
            <Link
              to="/marketplace"
              className="border border-white text-white hover:bg-white hover:text-teal-800 px-6 py-3 rounded-md font-medium transition-colors"
            >
              Browse All Products
            </Link>
          </div>
        </div>
      </section>

      <WebFooter />
    </div>
  );
};

export default Marketplace;