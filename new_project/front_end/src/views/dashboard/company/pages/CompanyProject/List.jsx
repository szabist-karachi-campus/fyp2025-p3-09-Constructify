import { useState, useEffect } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import ListHeader from "../../../../../components/dashboard/List/ListHeader";
import { columns, filters } from "./CompanyProjectData";
import ListFilters from "../../../../../components/dashboard/List/ListFilters";
import ListPagination from "../../../../../components/dashboard/List/ListPagination";
import {
  AiOutlineDelete,
  AiOutlineMore,
  AiOutlineCheckCircle,
  AiOutlineClockCircle,
  AiOutlineCloseCircle
} from "react-icons/ai";
import ListTableHeader from "../../../../../components/dashboard/List/ListTableHeader";
import ListNoRecords from "../../../../../components/dashboard/List/ListNoRecords";
import Dropdown from "../../../../../components/general/Dropdown";
import Swal from "sweetalert2";
import { deleteProject, fetchProjects, updateProject } from "../../../../../api/projectAPIs";
import { formatText } from "../../../../../helpers/general";

const CompanyProject = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [filter, setFilter] = useState("");
  const [page, setPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [total, setTotal] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(false);

  const initialFetch = () => {
    setLoading(true);
    fetchProjects(dispatch, {
      status: filter,
      page,
      perPage: itemsPerPage,
      search: searchQuery
    })
      .then(response => {
        setProjects(response.projects);
        setTotal(response.total);
      })
      .catch(error => {
        console.error("Failed to fetch projects:", error);
        Swal.fire('Error', 'Failed to load projects', 'error');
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
        const result = await updateProject(id, { approvalStatus: status });
        if(result.success) {
          initialFetch();
          await Swal.fire(
            'Updated!',
            `Project status has been changed to ${status}.`,
            'success'
          );
        } else {
          throw new Error(result.message || 'Status update failed');
        }
      } catch (error) {
        console.error(error);
        await Swal.fire(
          'Error!',
          error.message || 'Failed to update project status',
          'error'
        );
      }
    };
  

  const handleDelete = async (project, e) => {
    e?.stopPropagation();
    const result = await Swal.fire({
      title: `Delete ${project.name}?`,
      html: `
              <p>This action cannot be undone. All project data will be permanently removed.</p>
              <p class="mt-2">Type <strong>${project.name}</strong> to confirm:</p>
          `,
      icon: 'warning',
      input: 'text',
      inputPlaceholder: 'Enter project name...',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      confirmButtonText: 'Delete',
      cancelButtonText: 'Cancel',
      reverseButtons: true,
      inputValidator: (value) => {
        if (!value) return 'You need to enter the project name!';
        if (value !== project.name) return 'The name does not match!';
      }
    });

    if (result.isConfirmed) {
      try {
        const response = await deleteProject(project.id);
        if (response.success) {
          initialFetch();
          await Swal.fire(
            'Deleted!',
            'The project has been deleted.',
            'success'
          );
        } else {
          throw new Error(response.message || 'Delete failed');
        }
      } catch (error) {
        console.error(error);
        await Swal.fire(
          'Error!',
          error.message || 'Failed to delete project',
          'error'
        );
      }
    }
  };
  // ['not_started', 'in_progress', 'completed']
  const renderStatusBadge = (status) => {
    const statusConfig = {
      completed: {
        icon: <AiOutlineCheckCircle className="mr-1" />,
        color: "bg-green-100 text-green-800",
        label: "Completed"
      },
      in_progress: {
        icon: <AiOutlineClockCircle className="mr-1" />,
        color: "bg-yellow-100 text-yellow-800",
        label: "In Progress"
      },
      not_started: {
        icon: <AiOutlineCloseCircle className="mr-1" />,
        color: "bg-red-100 text-red-800",
        label: "Not Started"
      }
    };

    const config = statusConfig[status?.toLowerCase()] || {
      icon: null,
      color: "bg-gray-100 text-gray-800",
      label: status || "Unknown"
    };

    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.color}`}>
        {config.icon}
        {formatText(config.label)}
      </span>
    );
  };

  const getActionOptions = (project) => {
    const baseActions = [];
    const status = project.approvalStatus?.toLowerCase();

    if (status !== 'approved') {
      baseActions.push({
        label: "Mark as Approved",
        icon: <AiOutlineCheckCircle className="text-green-600" />,
        onClick: (e) => {
          e.stopPropagation();
          handleStatusChange(project.id, "approved");
        },
        className: "text-green-700 hover:bg-green-50"
      });
    }

    if (status !== 'pending') {
      baseActions.push({
        label: "Mark as Pending",
        icon: <AiOutlineClockCircle className="text-yellow-500" />,
        onClick: (e) => {
          e.stopPropagation();
          handleStatusChange(project.id, "pending");
        },
        className: "text-yellow-700 hover:bg-yellow-50"
      });
    }

    if (status !== 'rejected') {
      baseActions.push({
        label: "Reject Project",
        icon: <AiOutlineCloseCircle className="text-red-600" />,
        onClick: (e) => {
          e.stopPropagation();
          handleStatusChange(project.id, "rejected");
        },
        className: "text-red-700 hover:bg-red-50"
      });
    }

    baseActions.push({
      label: "Delete",
      icon: <AiOutlineDelete className="text-red-600" />,
      onClick: (e) => handleDelete(project, e),
      className: "text-red-700 hover:bg-red-50"
    });

    return baseActions;
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div className="p-4 md:p-8 bg-teal-50 min-h-screen">
      <ListHeader
        name="Project Management"
        description="Manage your company's projects"
      />

      <ListFilters
        filters={filters}
        search={searchQuery}
        setSearch={setSearchQuery}
        activeFilter={filter}
        setActiveFilter={setFilter}
        loading={loading}
        btnLabel="Add Project"
        btnRoute="/dashboard/company/project/create"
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
              ) : projects?.length === 0 ? (
                <ListNoRecords recordAs="project" colSpan={columns.length} />
              ) : (
                projects?.map((project, index) => (
                  <tr
                    key={`${project.id}-${index}`}
                    onClick={() => navigate(`/dashboard/company/project/${project.id}`)}
                    className="cursor-pointer hover:bg-gray-50 transition"
                  >
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {(page - 1) * itemsPerPage + index + 1}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10 rounded-full bg-teal-100 flex items-center justify-center text-teal-800 font-bold">
                          <div className="relative">
                            {project.image ? (
                              <img
                                src={project.image}
                                className="h-10 w-10 rounded-full object-cover"
                                alt={project.name}
                                onError={(e) => {
                                  e.target.onerror = null;
                                  e.target.src = "https://cdn-icons-png.flaticon.com/512/10446/10446694.png";
                                }}
                              />
                            ) : (
                              <div className="flex-shrink-0 h-10 w-10 rounded-full bg-teal-100 flex items-center justify-center text-teal-800 font-bold">
                                {project.name?.charAt(0) || 'C'}
                              </div>
                            )}
                          </div>
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">
                            {project.name}
                          </div>
                          <div className="text-sm text-gray-500 mt-1">
                            {renderStatusBadge(project.completionStatus)}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {project.address}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {project.type}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 flex flex-col">
                      <small>{formatDate(project.startDate)}</small>
                      <small>{formatDate(project.estimatedCompletionDate)}</small>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {formatDate(project.createdAt)}
                    </td>
                    <td onClick={(e) => { e.preventDefault(); e.stopPropagation() }} className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex justify-end">
                        <Dropdown
                          left
                          btnClasses="p-1 rounded-md hover:bg-gray-100 text-gray-400 hover:text-gray-600 focus:outline-none"
                          dropdownClasses="mt-1 w-48"
                          options={getActionOptions(project)}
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
        records={projects}
        recordAs="Projects"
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

export default CompanyProject;