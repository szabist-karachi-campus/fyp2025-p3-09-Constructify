import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { AiOutlineSearch, AiOutlineUser, AiOutlineUserAdd } from "react-icons/ai";
import Logo from "../../assets/logo.png";
import { fetchPublicProducts } from "../../api/productAPIs";
import { useDispatch, useSelector } from "react-redux";
import { humanizeTime } from "../../helpers/timeFormat";

const Marketplace = () => {
  const filters = ["All", "Cement", "Steel", "Bricks", "Sand", "Tools", "Gravel", "Wood", "Paint", "Pipes"];
  const [searchTerm, setSearchTerm] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");
  const [sortOption, setSortOption] = useState("none");
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  const dispatch = useDispatch();
  const reduxProducts = useSelector(state => state.product?.publicProducts || []);

  // Dummy product data
  const dummyProducts = [
    {
      id: 1,
      name: "Premium Cement",
      company: "Lucky Cement",
      createdAt: new Date(),
      price: 1200,
      description: "High quality cement for all construction needs",
      tags: ["Cement", "Construction"],
      vendorLink: "https://example.com/lucky-cement"
    },
    {
      id: 2,
      name: "Steel Bars",
      company: "Amreli Steels",
      createdAt: new Date(Date.now() - 86400000),
      price: 1800,
      description: "Strong steel bars for reinforcement",
      tags: ["Steel", "Rebar"],
      vendorLink: "https://example.com/amreli-steels"
    },
    {
      id: 3,
      name: "Red Bricks",
      company: "Brick Masters",
      createdAt: new Date(Date.now() - 172800000),
      price: 15,
      description: "Traditional red clay bricks",
      tags: ["Bricks", "Clay"],
      vendorLink: "https://example.com/brick-masters"
    },
    {
      id: 4,
      name: "Fine Sand",
      company: "Desert Sands",
      createdAt: new Date(Date.now() - 259200000),
      price: 800,
      description: "Washed fine sand for construction",
      tags: ["Sand", "Aggregate"],
      vendorLink: "https://example.com/desert-sands"
    },
    {
      id: 5,
      name: "Hammer",
      company: "Tool Masters",
      createdAt: new Date(Date.now() - 345600000),
      price: 450,
      description: "Professional grade hammer",
      tags: ["Tools", "Hammer"],
      vendorLink: "https://example.com/tool-masters"
    },
    {
      id: 6,
      name: "Wood Planks",
      company: "Timber Solutions",
      createdAt: new Date(Date.now() - 432000000),
      price: 2500,
      description: "Premium quality wood planks",
      tags: ["Wood", "Timber"],
      vendorLink: "https://example.com/timber-solutions"
    }
  ];

  // Combine dummy products with Redux products
  const products = reduxProducts.length > 0 ? reduxProducts : dummyProducts;

  useEffect(() => {
    const loadProducts = async () => {
      try {
        setLoading(true);
        await fetchPublicProducts(dispatch);
      } catch (error) {
        console.error("Error loading products:", error);
      } finally {
        setLoading(false);
      }
    };
    
    loadProducts();
  }, [dispatch]);

  const filteredProducts = products
    .filter(product => {
      const productTags = Array.isArray(product.tags)
        ? product.tags
        : product.tags?.split(",").map(tag => tag.trim()) || [];
      return activeFilter === "All" || productTags.includes(activeFilter);
    })
    .filter(product => 
      product.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.description?.toLowerCase().includes(searchTerm.toLowerCase())
    )
    .sort((a, b) => {
      if (sortOption === "lowToHigh") return a.price - b.price;
      if (sortOption === "highToLow") return b.price - a.price;
      return 0;
    });

  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
  const paginatedProducts = filteredProducts.slice(
    (currentPage - 1) * itemsPerPage, 
    currentPage * itemsPerPage
  );

  return (
    <div className="bg-white min-h-screen flex flex-col">
      {/* Header */}
      <header className="sticky top-0 bg-white flex justify-between items-center py-3 px-6 shadow z-50">
        <img src={Logo} className="h-12" alt="Project Logo" />
        <ul className="flex gap-4">
          <li>
            <Link to="/auth/signin" className="flex items-center text-teal-600 font-semibold hover:text-teal-800">
              <AiOutlineUser className="mr-1 text-lg" /> Sign In
            </Link>
          </li>
          <li>
            <Link to="/auth/signup" className="flex items-center text-teal-600 font-semibold hover:text-teal-800">
              <AiOutlineUserAdd className="mr-1 text-lg" /> Sign Up
            </Link>
          </li>
        </ul>
      </header>

      {/* Marketplace Title */}
      <div className="px-6 pt-8">
        <h2 className="text-3xl font-bold text-teal-900 mb-4">Marketplace</h2>

        {/* Search and Add Product */}
        <div className="flex flex-col md:flex-row justify-between gap-4">
          <div className="flex border-2 border-teal-900 rounded-full px-4 py-2 w-full max-w-lg">
            <input
              type="text"
              placeholder="Search for products..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex-1 outline-none text-teal-900 bg-transparent"
            />
            <AiOutlineSearch className="text-xl text-teal-900" />
          </div>
          <Link to="/vendorregister">
            <button className="bg-teal-900 text-white px-6 py-3 rounded-lg font-semibold hover:bg-teal-700">
              Add Product
            </button>
          </Link>
        </div>
      </div>

      {/* Filters and Sort */}
      <div className="px-6 py-4 flex flex-col lg:flex-row justify-between gap-4">
        <div className="flex overflow-auto gap-2 text-teal-900 font-semibold">
          {filters.map((filter, index) => (
            <button
              key={index}
              onClick={() => setActiveFilter(filter)}
              className={`px-4 py-2 rounded-full border transition duration-200 ${
                activeFilter === filter
                  ? "bg-teal-900 text-white ring-2 ring-teal-400"
                  : "border-teal-900 text-teal-900 hover:bg-teal-100"
              }`}
            >
              {filter}
            </button>
          ))}
        </div>
        <select
          value={sortOption}
          onChange={(e) => setSortOption(e.target.value)}
          className="border border-teal-900 text-teal-900 rounded px-4 py-2"
        >
          <option value="none">Sort By</option>
          <option value="lowToHigh">Price: Low to High</option>
          <option value="highToLow">Price: High to Low</option>
        </select>
      </div>

      {/* Product Cards */}
      {loading ? (
        <div className="flex justify-center items-center h-64">
          <p className="text-center text-teal-900 font-semibold">Loading products...</p>
        </div>
      ) : (
        <div className="p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {paginatedProducts.length > 0 ? (
            paginatedProducts.map((product, index) => (
              <div key={index} className="bg-white p-5 border rounded-lg shadow hover:shadow-md transition">
                <h3 className="text-xl font-bold text-teal-900 mb-1">{product.name}</h3>
                <p className="text-sm font-medium text-gray-700 mb-1">{product.company}</p>
                <p className="text-sm text-gray-400 mb-2">{humanizeTime(product.createdAt)}</p>
                <p className="text-md text-teal-900 font-semibold mb-1">PKR {product.price}</p>
                <p className="text-gray-600 text-sm mb-3">{product.description}</p>
                <div className="flex flex-wrap gap-2">
                  {(Array.isArray(product.tags) 
                    ? product.tags 
                    : (product.tags || "").split(",").map(tag => tag.trim())
                  .filter(tag => tag)
                  .map((tag, i) => (
                    <span key={i} className="bg-gray-200 px-3 py-1 rounded-full text-sm text-gray-800">
                      {tag}
                    </span>
                  )))}
                </div>
                {product.vendorLink && (
                  <a
                    href={product.vendorLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block mt-4 text-sm text-teal-700 underline"
                  >
                    Visit Vendor
                  </a>
                )}
              </div>
            ))
          ) : (
            <div className="col-span-full text-center py-10">
              <p className="text-teal-900 font-semibold">No products found</p>
              {products.length === 0 && (
                <p className="text-gray-600 mt-2">The product list is empty</p>
              )}
              {products.length > 0 && filteredProducts.length === 0 && (
                <p className="text-gray-600 mt-2">No products match your filters</p>
              )}
            </div>
          )}
        </div>
      )}

      {/* Pagination - Only show if there are products */}
      {filteredProducts.length > 0 && (
        <div className="flex justify-center items-center gap-4 mt-4 mb-12">
          <button
            disabled={currentPage === 1}
            onClick={() => setCurrentPage(prev => prev - 1)}
            className={`px-4 py-2 rounded-full ${
              currentPage === 1 
                ? "bg-gray-300 text-gray-600 cursor-not-allowed" 
                : "bg-teal-300 hover:bg-teal-400 text-white"
            }`}
          >
            Previous
          </button>
          <span className="text-teal-800 font-semibold">
            Page {currentPage} of {totalPages}
          </span>
          <button
            disabled={currentPage === totalPages || totalPages === 0}
            onClick={() => setCurrentPage(prev => prev + 1)}
            className={`px-4 py-2 rounded-full ${
              currentPage === totalPages || totalPages === 0
                ? "bg-gray-300 text-gray-600 cursor-not-allowed"
                : "bg-teal-800 hover:bg-teal-900 text-white"
            }`}
          >
            Next
          </button>
        </div>
      )}

      {/* Footer */}
      <footer className="bg-teal-600 text-white px-10 py-10">
        <div className="flex flex-col lg:flex-row gap-10">
          <div className="flex-1">
            <img src={Logo} className="w-32 mb-2" alt="Logo" />
            <p>Build Today, Live Tomorrow</p>
          </div>
          <div className="flex flex-wrap gap-12 flex-[3]">
            <div>
              <h4 className="font-semibold mb-2">Constructify Inc.</h4>
              <ul className="text-sm space-y-1">
                <li>Address: 567 Construction Lane, Build City</li>
                <li>Phone: (123) 456-7890</li>
                <li>Email: support@constructify.com</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-2">Quick Links</h4>
              <ul className="text-sm space-y-1">
                <li><Link to="/services" className="hover:underline">Services</Link></li>
                <li><Link to="/portfolio" className="hover:underline">Portfolio</Link></li>
                <li><Link to="/contact" className="hover:underline">Contact Us</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-2">Support</h4>
              <ul className="text-sm space-y-1">
                <li><Link to="/contact" className="hover:underline">Contact Form</Link></li>
                <li><Link to="/support" className="hover:underline">Customer Support</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-2">Legal</h4>
              <ul className="text-sm space-y-1">
                <li>© {new Date().getFullYear()} Constructify Inc.</li>
                <li>All Rights Reserved.</li>
              </ul>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Marketplace;