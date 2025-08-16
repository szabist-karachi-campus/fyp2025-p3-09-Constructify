import { useState, useEffect } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import ListHeader from "../../../../../components/dashboard/List/ListHeader";
import { columns } from "./AdminProductData";
import ListPagination from "../../../../../components/dashboard/List/ListPagination";
import {
  AiOutlineCheck,
  AiOutlineClose,
  AiOutlineDelete,
  AiOutlineFieldTime,
  AiOutlineMore,
  AiOutlineSafety,
  AiOutlineClockCircle,
  AiOutlineCloseCircle
} from "react-icons/ai";
import ListTableHeader from "../../../../../components/dashboard/List/ListTableHeader";
import ListNoRecords from "../../../../../components/dashboard/List/ListNoRecords";
import Dropdown from "../../../../../components/general/Dropdown";
import Swal from "sweetalert2";
import { deleteProduct, fetchProducts, updateProduct } from "../../../../../api/productAPIs";
import ListFilters from "../../../../../components/dashboard/List/ListFilters";

const AdminProduct = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [filter, setFilter] = useState("");
  const [page, setPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [total, setTotal] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(false);

  const initialFetch = () => {
    setLoading(true);
    fetchProducts(dispatch, { status: filter, page, perPage: itemsPerPage, search: searchQuery })
      .then(response => {
        setProducts(response.products);
        setTotal(response.total);
      })
      .catch(error => {
        console.error("Failed to fetch products:", error);
        Swal.fire('Error', 'Failed to load products', 'error');
      })
      .finally(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    initialFetch();
  }, [dispatch, filter, page, itemsPerPage, searchQuery]);

  useEffect(() => {
    setPage(1);
  }, [itemsPerPage, filter, searchQuery]);

  const handleAction = async (id, action) => {
    try {
      const result = await updateProduct(id, {status: action});
      if(result.success) {
        initialFetch();
        await Swal.fire(
          'Updated!',
          `Product has been ${action}.`,
          'success'
        );
      } else {
        throw new Error(result.message || 'Update failed');
      }
    } catch (error) {
      console.error(error);
      await Swal.fire(
        'Error!',
        error.message || 'Failed to update product status',
        'error'
      );
    }
  };

  const handleDelete = async (product, e) => {
    e.stopPropagation();
    const result = await Swal.fire({
      title: `Delete ${product.name}?`,
      html: `
              <p>This action cannot be undone. All product data will be permanently removed.</p>
              <p class="mt-2">Type <strong>${product.name}</strong> to confirm:</p>
          `,
      icon: 'warning',
      input: 'text',
      inputPlaceholder: 'Enter product name...',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      confirmButtonText: 'Delete',
      cancelButtonText: 'Cancel',
      reverseButtons: true,
      inputValidator: (value) => {
        if (!value) return 'You need to enter the product name!';
        if (value !== product.name) return 'The name does not match!';
      }
    });

    if (result.isConfirmed) {
      try {
        const response = await deleteProduct(product.id);
        if (response.success) {
          initialFetch();
          await Swal.fire(
            'Deleted!',
            'The product has been deleted.',
            'success'
          );
        } else {
          throw new Error(response.message || 'Delete failed');
        }
      } catch (error) {
        console.error(error);
        await Swal.fire(
          'Error!',
          error.message || 'Failed to delete product',
          'error'
        );
      }
    }
  };

  const renderStatusBadge = (status) => {
    const statusConfig = {
      approved: {
        icon: <AiOutlineSafety className="mr-1" />,
        color: "bg-green-100 text-green-800",
        label: "Approved"
      },
      pending: {
        icon: <AiOutlineClockCircle className="mr-1" />,
        color: "bg-yellow-100 text-yellow-800",
        label: "Pending"
      },
      rejected: {
        icon: <AiOutlineCloseCircle className="mr-1" />,
        color: "bg-red-100 text-red-800",
        label: "Rejected"
      }
    };

    const config = statusConfig[status] || {
      icon: null,
      color: "bg-gray-100 text-gray-800",
      label: status
    };

    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.color}`}>
        {config.icon}
        {config.label}
      </span>
    );
  };

  const getActionOptions = (product) => {
    const statusActions = {
      pending: [
        {
          label: "Approve",
          icon: <AiOutlineCheck className="text-green-600" />,
          onClick: (e) => {
            e.stopPropagation();
            handleAction(product.id, "approved");
          },
          className: "text-green-700 hover:bg-green-50"
        },
        {
          label: "Reject",
          icon: <AiOutlineClose className="text-red-600" />,
          onClick: (e) => {
            e.stopPropagation();
            handleAction(product.id, "rejected");
          },
          className: "text-red-700 hover:bg-red-50"
        }
      ],
      approved: [
        {
          label: "Mark as Pending",
          icon: <AiOutlineFieldTime className="text-yellow-500" />,
          onClick: (e) => {
            e.stopPropagation();
            handleAction(product.id, "pending");
          },
          className: "text-yellow-700 hover:bg-yellow-50"
        },
        {
          label: "Reject",
          icon: <AiOutlineClose className="text-red-600" />,
          onClick: (e) => {
            e.stopPropagation();
            handleAction(product.id, "rejected");
          },
          className: "text-red-700 hover:bg-red-50"
        }
      ],
      rejected: [
        {
          label: "Mark as Pending",
          icon: <AiOutlineFieldTime className="text-yellow-500" />,
          onClick: (e) => {
            e.stopPropagation();
            handleAction(product.id, "pending");
          },
          className: "text-yellow-700 hover:bg-yellow-50"
        },
        {
          label: "Approve",
          icon: <AiOutlineCheck className="text-green-600" />,
          onClick: (e) => {
            e.stopPropagation();
            handleAction(product.id, "approved");
          },
          className: "text-green-700 hover:bg-green-50"
        }
      ]
    };

    const actions = statusActions[product.status] || [];

    return [
      ...actions,
      {
        label: "Delete",
        icon: <AiOutlineDelete className="text-red-600" />,
        onClick: (e) => handleDelete(product, e),
        className: "text-red-700 hover:bg-red-50"
      }
    ];
  };

  return (
    <div className="p-4 md:p-8 bg-teal-50 min-h-screen">
      <ListHeader
        name="Product Management"
        description="Manage and review all products"
      />

      <ListFilters
        search={searchQuery}
        setSearch={setSearchQuery}
        loading={loading}
        btnLabel="Add Product"
        btnRoute="/dashboard/admin/product/create"
      />

      <div className="bg-white rounded-xl shadow-lg overflow-hidden mt-6">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <ListTableHeader columns={columns} />
            <tbody className="bg-white divide-y divide-gray-200">
              {loading ? (
                <tr>
                  <td colSpan={columns.length} className="p-4 text-center">
                    <div className="flex justify-center">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600"></div>
                    </div>
                  </td>
                </tr>
              ) : products.length === 0 ? (
                <ListNoRecords recordAs="product" colSpan={columns.length} />
              ) : (
                products.map((product, index) => (
                  <tr
                    key={`${product.id}-${index}`}
                    onClick={() => navigate(`/dashboard/admin/product/${product.id}`)}
                    className="cursor-pointer hover:bg-gray-50 transition"
                  >
                    <td className="p-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {(page - 1) * itemsPerPage + index + 1}
                    </td>
                    <td className="p-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10 rounded-full bg-teal-100 flex items-center justify-center text-teal-800 font-bold">
                          <div className="relative">
                            {product.image ? (
                              <img
                                src={product.image}
                                className="h-10 w-10 rounded-full object-cover"
                                alt={product.name}
                                onError={(e) => {
                                  e.target.onerror = null;
                                  e.target.src = "https://cdn-icons-png.flaticon.com/512/10446/10446694.png";
                                }}
                              />
                            ) : (
                              <div className="flex-shrink-0 h-10 w-10 rounded-full bg-teal-100 flex items-center justify-center text-teal-800 font-bold">
                                {product.name?.charAt(0) || 'P'}
                              </div>
                            )}
                          </div>
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">
                            {product.name}
                          </div>
                          <div className="text-sm text-gray-500">
                            {renderStatusBadge(product.status)}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="p-4 whitespace-nowrap text-sm text-gray-500">
                      {product.company}
                    </td>
                    <td className="p-4 whitespace-nowrap text-sm text-gray-500">
                      <a
                        href={product.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-teal-600 hover:underline"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {product.website}
                      </a>
                    </td>
                    <td className="p-4 whitespace-nowrap text-sm text-gray-500">
                      {product.formattedCreatedAt}
                    </td>
                    <td onClick={(e) => { e.preventDefault(); e.stopPropagation() }} className="p-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex justify-end">
                        <Dropdown
                          left
                          btnClasses="p-1 rounded-md hover:bg-gray-100 text-gray-400 hover:text-gray-600 focus:outline-none"
                          dropdownClasses="mt-1 w-48"
                          options={getActionOptions(product)}
                          onClick={(e) => e.stopPropagation()}
                        >
                          <AiOutlineMore className="h-5 w-5" />
                        </Dropdown>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <ListPagination
        records={products}
        recordAs="Products"
        total={total}
        page={page}
        setPage={setPage}
        itemsPerPage={itemsPerPage}
        setItemsPerPage={setItemsPerPage}
        loading={loading}
      />
    </div>
  );
};

export default AdminProduct;