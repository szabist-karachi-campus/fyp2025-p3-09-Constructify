import { useState, useEffect } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import ListHeader from "../../../../../components/dashboard/List/ListHeader";
import { columns } from "./AdminUserData";
import ListFilters from "../../../../../components/dashboard/List/ListFilters";
import ListPagination from "../../../../../components/dashboard/List/ListPagination";
import { AiOutlineDelete, AiOutlineMore } from "react-icons/ai";
import ListTableHeader from "../../../../../components/dashboard/List/ListTableHeader";
import ListNoRecords from "../../../../../components/dashboard/List/ListNoRecords";
import Dropdown from "../../../../../components/general/Dropdown";
import Swal from "sweetalert2";
import { deleteUser, fetchUsers } from "../../../../../api/userAPIs";

const AdminUser = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [page, setPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [total, setTotal] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(false);

  const initialFetch = () => {
    setLoading(true);
    fetchUsers(dispatch, { page, perPage: itemsPerPage, search: searchQuery })
      .then(response => {
        setUsers(response.users);
        setTotal(response.total);
      })
      .catch(error => {
        console.error("Failed to fetch users:", error);
        Swal.fire('Error', 'Failed to load users', 'error');
      })
      .finally(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    initialFetch();
  }, [dispatch, page, itemsPerPage, searchQuery]);

  useEffect(() => {
    setPage(1);
  }, [itemsPerPage]);

  const handleDelete = async (user, e) => {
    e?.stopPropagation();
    const result = await Swal.fire({
      title: `Delete ${user.name}?`,
      html: `
              <p>This action cannot be undone. All user data will be permanently removed.</p>
              <p class="mt-2">Type <strong>${user.name}</strong> to confirm:</p>
          `,
      icon: 'warning',
      input: 'text',
      inputPlaceholder: 'Enter user name...',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      confirmButtonText: 'Delete',
      cancelButtonText: 'Cancel',
      reverseButtons: true,
      inputValidator: (value) => {
        if (!value) return 'You need to enter the user name!';
        if (value !== user.name) return 'The name does not match!';
      }
    });

    if (result.isConfirmed) {
      try {
        const response = await deleteUser(user.id);
        if (response.success) {
          initialFetch();
          await Swal.fire(
            'Deleted!',
            'The user has been deleted.',
            'success'
          );
        } else {
          throw new Error(response.message || 'Delete failed');
        }
      } catch (error) {
        console.error(error);
        await Swal.fire(
          'Error!',
          error.message || 'Failed to delete user',
          'error'
        );
      }
    }
  };

  const getActionOptions = (user) => {
    return [
      {
        label: "Delete",
        icon: <AiOutlineDelete className="text-red-600" />,
        onClick: (e) => handleDelete(user, e),
        className: "text-red-700 hover:bg-red-50"
      }
    ];
  };

  return (
    <div className="p-4 md:p-8 bg-teal-50 min-h-screen">
      <ListHeader
        name="User Management"
        description="Manage and review all system users"
      />

      <ListFilters
        search={searchQuery}
        setSearch={setSearchQuery}
        loading={loading}
        btnLabel="Add User"
        btnRoute="/dashboard/admin/user/create"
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
              ) : users.length === 0 ? (
                <ListNoRecords recordAs="user" colSpan={columns.length} />
              ) : (
                users.map((user, index) => (
                  <tr
                    key={`${user.id}-${index}`}
                    onClick={() => navigate(`/dashboard/admin/user/${user.id}`)}
                    className="cursor-pointer hover:bg-gray-50 transition"
                  >
                    <td className="p-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {(page - 1) * itemsPerPage + index + 1}
                    </td>
                    <td className="p-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="relative">
                          {user.image ? (
                            <img
                              src={user.image}
                              className="h-10 w-10 rounded-full object-cover"
                              alt={user.name}
                              onError={(e) => {
                                e.target.onerror = null;
                                e.target.src = "https://cdn-icons-png.flaticon.com/512/10446/10446694.png";
                              }}
                            />
                          ) : (
                            <div className="flex-shrink-0 h-10 w-10 rounded-full bg-teal-100 flex items-center justify-center text-teal-800 font-bold">
                              {user.name?.charAt(0) || 'U'}
                            </div>
                          )}
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">
                            {user.name}
                          </div>
                          <div className="text-sm text-gray-500">
                            {user.role}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="p-4 whitespace-nowrap text-sm text-gray-500">
                      {user.email}
                    </td>
                    <td className="p-4 whitespace-nowrap text-sm text-gray-500">
                      {user.phone}
                    </td>
                    <td className="p-4 whitespace-nowrap text-sm text-gray-500">
                      {user.formattedCreatedAt}
                    </td>
                    <td onClick={(e) => { e.preventDefault(); e.stopPropagation() }} className="p-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex justify-end">
                        <Dropdown
                          left
                          btnClasses="p-1 rounded-md hover:bg-gray-100 text-gray-400 hover:text-gray-600 focus:outline-none"
                          dropdownClasses="mt-1 w-48"
                          options={getActionOptions(user)}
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
        records={users}
        recordAs="Users"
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

export default AdminUser;