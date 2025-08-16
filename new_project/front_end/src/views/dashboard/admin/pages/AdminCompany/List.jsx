import { useState, useEffect } from "react";
import { deleteCompany, fetchCompanies, updateCompany } from "../../../../../api/companyAPIs";
import { useDispatch } from "react-redux";
import ListHeader from "../../../../../components/dashboard/List/ListHeader";
import { columns, filters } from "./AdminCompanyData";
import ListFilters from "../../../../../components/dashboard/List/ListFilters";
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
import { useNavigate } from "react-router-dom";

const AdminCompany = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [companies, setCompanies] = useState([]);
  const [filter, setFilter] = useState("");
  const [page, setPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [total, setTotal] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(false);

  const initialFetch = () => {
    setLoading(true);
    fetchCompanies(dispatch, { status: filter, page, perPage: itemsPerPage, search: searchQuery })
      .then(response => {
        setCompanies(response.companies);
        setTotal(response.total);
      })
      .catch(error => {
        console.error("Failed to fetch companies:", error);
        Swal.fire('Error', 'Failed to load companies', 'error');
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
      const result = await updateCompany(id, { status: action });
      if (result.success) {
        initialFetch();
        await Swal.fire(
          'Updated!',
          `Company has been ${action}.`,
          'success'
        );
      } else {
        throw new Error(result.message || 'Update failed');
      }
    } catch (error) {
      console.error(error);
      await Swal.fire(
        'Error!',
        error.message || 'Failed to update company status',
        'error'
      );
    }
  };

  const handleDelete = async (company, e) => {
    e.stopPropagation();
    const result = await Swal.fire({
      title: `Delete ${company.name}?`,
      html: `
              <p>This action cannot be undone. All company data will be permanently removed.</p>
              <p class="mt-2">Type <strong>${company.name}</strong> to confirm:</p>
          `,
      icon: 'warning',
      input: 'text',
      inputPlaceholder: 'Enter company name...',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      confirmButtonText: 'Delete',
      cancelButtonText: 'Cancel',
      reverseButtons: true,
      inputValidator: (value) => {
        if (!value) return 'You need to enter the company name!';
        if (value !== company.name) return 'The name does not match!';
      }
    });

    if (result.isConfirmed) {
      try {
        const response = await deleteCompany(company.id);
        if (response.success) {
          initialFetch();
          await Swal.fire(
            'Deleted!',
            'The company has been deleted.',
            'success'
          );
        } else {
          throw new Error(response.message || 'Delete failed');
        }
      } catch (error) {
        console.error(error);
        await Swal.fire(
          'Error!',
          error.message || 'Failed to delete company',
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

  const getActionOptions = (company) => {
    const statusActions = {
      pending: [
        {
          label: "Approve",
          icon: <AiOutlineCheck className="text-green-600" />,
          onClick: (e) => {
            e.stopPropagation();
            handleAction(company.id, "approved");
          },
          className: "text-green-700 hover:bg-green-50"
        },
        {
          label: "Reject",
          icon: <AiOutlineClose className="text-red-600" />,
          onClick: (e) => {
            e.stopPropagation();
            handleAction(company.id, "rejected");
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
            handleAction(company.id, "pending");
          },
          className: "text-yellow-700 hover:bg-yellow-50"
        },
        {
          label: "Reject",
          icon: <AiOutlineClose className="text-red-600" />,
          onClick: (e) => {
            e.stopPropagation();
            handleAction(company.id, "rejected");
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
            handleAction(company.id, "pending");
          },
          className: "text-yellow-700 hover:bg-yellow-50"
        },
        {
          label: "Approve",
          icon: <AiOutlineCheck className="text-green-600" />,
          onClick: (e) => {
            e.stopPropagation();
            handleAction(company.id, "approved");
          },
          className: "text-green-700 hover:bg-green-50"
        }
      ]
    };

    const actions = statusActions[company.status] || [];

    return [
      ...actions,
      {
        label: "Delete",
        icon: <AiOutlineDelete className="text-red-600" />,
        onClick: (e) => handleDelete(company, e),
        className: "text-red-700 hover:bg-red-50"
      }
    ];
  };

  return (
    <div className="p-4 md:p-8 bg-teal-50 min-h-screen">
      <ListHeader
        name="Company Management"
        description="Manage and review all registered companies"
      />

      <ListFilters
        filters={filters}
        search={searchQuery}
        setSearch={setSearchQuery}
        activeFilter={filter}
        setActiveFilter={setFilter}
        loading={loading}
        btnLabel="Add Company"
        btnRoute="/dashboard/admin/company/create"
      />

      <div className="bg-white rounded-xl shadow-lg overflow-hidden mt-6">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <ListTableHeader columns={columns.filter(col => col.key !== 'status')} />
            <tbody className="bg-white divide-y divide-gray-200">
              {loading ? (
                <tr>
                  <td colSpan={columns.length} className="p-4 text-center">
                    <div className="flex justify-center">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600"></div>
                    </div>
                  </td>
                </tr>
              ) : companies.length === 0 ? (
                <ListNoRecords recordAs="company" colSpan={columns.length} />
              ) : (
                companies.map((company, index) => (
                  <tr
                    key={`${company.id}-${index}`}
                    onClick={() => navigate(`/dashboard/admin/company/${company.id}`)}
                    className="cursor-pointer hover:bg-gray-50 transition"
                  >
                    <td className="p-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {(page - 1) * itemsPerPage + index + 1}
                    </td>
                    <td className="p-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="relative">
                          {company.image ? (
                            <img
                              src={company.image}
                              className="h-10 w-10 rounded-full object-cover"
                              alt={company.name}
                              onError={(e) => {
                                e.target.onerror = null;
                                e.target.src = "https://cdn-icons-png.flaticon.com/512/10446/10446694.png";
                              }}
                            />
                          ) : (
                            <div className="flex-shrink-0 h-10 w-10 rounded-full bg-teal-100 flex items-center justify-center text-teal-800 font-bold">
                              {company.name?.charAt(0) || 'C'}
                            </div>
                          )}
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">
                            {company.name}
                          </div>
                          <div className="text-sm text-gray-500">
                            {renderStatusBadge(company.status)}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="p-4 whitespace-nowrap text-sm text-gray-500">
                      {company.email}
                    </td>
                    <td className="p-4 whitespace-nowrap text-sm text-gray-500">
                      {company.phone}
                    </td>
                    <td className="p-4 whitespace-nowrap text-sm text-gray-500">
                      {company.formattedCreatedAt}
                    </td>
                    <td onClick={(e) => { e.preventDefault(); e.stopPropagation() }} className="p-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex justify-end">
                        <Dropdown
                          left
                          btnClasses="p-1 rounded-md hover:bg-gray-100 text-gray-400 hover:text-gray-600 focus:outline-none"
                          dropdownClasses="mt-1 w-48"
                          options={getActionOptions(company)}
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
        records={companies}
        recordAs="Companies"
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

export default AdminCompany;