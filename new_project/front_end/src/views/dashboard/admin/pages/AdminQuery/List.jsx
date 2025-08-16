import { useState, useEffect } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import ListHeader from "../../../../../components/dashboard/List/ListHeader";
import { columns, filters } from "./AdminQueryData";
import ListFilters from "../../../../../components/dashboard/List/ListFilters";
import ListPagination from "../../../../../components/dashboard/List/ListPagination";
import {
  AiOutlineDelete,
  AiOutlineMore,
  AiOutlineCheckCircle,
  AiOutlineMail,
  AiOutlineClockCircle
} from "react-icons/ai";
import { BsPerson } from "react-icons/bs";
import ListTableHeader from "../../../../../components/dashboard/List/ListTableHeader";
import ListNoRecords from "../../../../../components/dashboard/List/ListNoRecords";
import Dropdown from "../../../../../components/general/Dropdown";
import Swal from "sweetalert2";
import { deleteQuery, fetchQueries, updateQuery } from "../../../../../api/queryAPIs";

const AdminQuery = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [queries, setQueries] = useState([]);
  const [filter, setFilter] = useState("");
  const [page, setPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [total, setTotal] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(false);

  const initialFetch = () => {
    setLoading(true);
    fetchQueries({ responded: filter, page, perPage: itemsPerPage, search: searchQuery })
      .then(response => {
        setQueries(response.queries);
        setTotal(response.total);
      })
      .catch(error => {
        console.error("Failed to fetch queries:", error);
        Swal.fire('Error', 'Failed to load queries', 'error');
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

  const handleStatusChange = async (id, status) => {
    try {
      const response = await updateQuery(id, { responded: status === "responded" });
      if (response.success) {
        initialFetch();
        await Swal.fire(
          'Updated!',
          `Query has been marked as ${status}.`,
          'success'
        );
      } else {
        throw new Error(response.message || 'Update failed');
      }
    } catch (error) {
      console.error(error);
      await Swal.fire(
        'Error!',
        error.message || 'Failed to update query status',
        'error'
      );
    }
  };

  const handleDelete = async (query, e) => {
    e?.stopPropagation();
    const result = await Swal.fire({
      title: `Delete query from ${query.name}?`,
      html: `
          <p>This action cannot be undone. The query will be permanently removed.</p>
      `,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      confirmButtonText: 'Delete',
      cancelButtonText: 'Cancel',
      reverseButtons: true,
    });

    if (result.isConfirmed) {
      try {
        const response = await deleteQuery(query.id);
        if (response.success) {
          initialFetch();
          await Swal.fire(
            'Deleted!',
            'The query has been deleted.',
            'success'
          );
        } else {
          throw new Error(response.message || 'Delete failed');
        }
      } catch (error) {
        console.error(error);
        await Swal.fire(
          'Error!',
          error.message || 'Failed to delete query',
          'error'
        );
      }
    }
  };

  const renderStatusBadge = (responded) => {
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
        responded ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-800"
      }`}>
        {responded ? (
          <>
            <AiOutlineCheckCircle className="mr-1" />
            Responded
          </>
        ) : (
          <>
            <AiOutlineClockCircle className="mr-1" />
            Pending
          </>
        )}
      </span>
    );
  };

  const getActionOptions = (query) => {
    const baseActions = [
      {
        label: query.responded ? "Mark as Pending" : "Mark as Responded",
        icon: query.responded ? (
          <AiOutlineClockCircle className="text-yellow-500" />
        ) : (
          <AiOutlineCheckCircle className="text-green-600" />
        ),
        onClick: (e) => {
          e.stopPropagation();
          handleStatusChange(query.id, query.responded ? "pending" : "responded");
        },
        className: query.responded ? "text-yellow-700 hover:bg-yellow-50" : "text-green-700 hover:bg-green-50"
      },
      {
        label: "Reply",
        icon: <AiOutlineMail className="text-blue-600" />,
        onClick: (e) => {
            navigate(`/dashboard/admin/query/${query.id}`)
        },
        className: "text-blue-700 hover:bg-blue-50"
      },
      {
        label: "Delete",
        icon: <AiOutlineDelete className="text-red-600" />,
        onClick: (e) => handleDelete(query, e),
        className: "text-red-700 hover:bg-red-50"
      }
    ];

    return baseActions;
  };

  return (
    <div className="p-4 md:p-8 bg-teal-50 min-h-screen">
      <ListHeader
        name="Contact Queries"
        description="Manage and respond to customer inquiries"
      />

      <ListFilters
        filters={filters}
        search={searchQuery}
        setSearch={setSearchQuery}
        activeFilter={filter}
        setActiveFilter={setFilter}
        loading={loading}
        showCreateButton={false}
      />

      <div className="bg-white rounded-xl shadow-lg overflow-hidden mt-6">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <ListTableHeader columns={columns} />
            <tbody className="bg-white divide-y divide-gray-200">
              {loading ? (
                <tr>
                  <td colSpan={columns.length} className="px-6 py-4 text-center">
                    <div className="flex justify-center">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600"></div>
                    </div>
                  </td>
                </tr>
              ) : queries?.length === 0 ? (
                <ListNoRecords recordAs="query" colSpan={columns.length} />
              ) : (
                queries?.map((query, index) => (
                  <tr
                    key={`${query._id}-${index}`}
                    className="cursor-pointer hover:bg-gray-50 transition"
                  >
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {(page - 1) * itemsPerPage + index + 1}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10 rounded-full bg-teal-100 flex items-center justify-center text-teal-800">
                          <BsPerson className="h-5 w-5" />
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">
                            {query.name}
                          </div>
                          <div className="text-sm text-gray-500">
                            {query.email}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {query.message.length > 50 ? `${query.message.substring(0, 50)}...` : query.message}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {renderStatusBadge(query.responded)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {query.formattedCreatedAt}
                    </td>
                    <td 
                      onClick={(e) => { e.preventDefault(); e.stopPropagation() }} 
                      className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium"
                    >
                      <div className="flex justify-end">
                        <Dropdown
                          left
                          btnClasses="p-1 rounded-md hover:bg-gray-100 text-gray-400 hover:text-gray-600 focus:outline-none"
                          dropdownClasses="mt-1 w-48"
                          options={getActionOptions(query)}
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
        records={queries}
        recordAs="Queries"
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

export default AdminQuery;