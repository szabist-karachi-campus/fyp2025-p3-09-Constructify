import { useState, useEffect } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import ListHeader from "../../../../../components/dashboard/List/ListHeader";
import { columns, filters } from "./CompanyJobData";
import ListPagination from "../../../../../components/dashboard/List/ListPagination";
import { 
  AiOutlineCheck, 
  AiOutlineClose, 
  AiOutlineDelete, 
  AiOutlineEdit,
  AiOutlineMore,
  AiOutlineClockCircle,
  AiOutlineEye,
  AiOutlineEyeInvisible
} from "react-icons/ai";
import { 
  BsBriefcase,
  BsCurrencyDollar,
  BsCalendar
} from "react-icons/bs";
import ListTableHeader from "../../../../../components/dashboard/List/ListTableHeader";
import ListNoRecords from "../../../../../components/dashboard/List/ListNoRecords";
import Dropdown from "../../../../../components/general/Dropdown";
import Swal from "sweetalert2";
import { fetchJobs, updateJob, deleteJob } from "../../../../../api/jobAPIs";
import ListFilters from "../../../../../components/dashboard/List/ListFilters";

const CompanyJob = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const [jobs, setJobs] = useState([]);
    const [filter, setFilter] = useState("");
    const [page, setPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(10);
    const [total, setTotal] = useState(0);
    const [searchQuery, setSearchQuery] = useState("");
    const [loading, setLoading] = useState(false);
  
    const initialFetch = () => {
      setLoading(true);
      fetchJobs(dispatch, {status: filter, page, perPage: itemsPerPage, search: searchQuery})
        .then(response => {
          setJobs(response.jobs);
          setTotal(response.total);
        })
        .catch(error => {
          console.error("Failed to fetch jobs:", error);
          Swal.fire('Error', 'Failed to load jobs', 'error');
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
        const result = await updateJob(id, {status: action});
        if(result.success) {
          initialFetch();
          await Swal.fire(
            'Updated!',
            `Job has been ${action}.`,
            'success'
          );
        } else {
          throw new Error(result.message || 'Update failed');
        }
      } catch (error) {
        console.error(error);
        await Swal.fire(
          'Error!',
          error.message || 'Failed to update job status',
          'error'
        );
      }
    };

    const handleDelete = async (job, e) => {
      e.stopPropagation();
      const result = await Swal.fire({
          title: `Delete "${job.name}" job?`,
          html: `
              <p>This action cannot be undone. All job data will be permanently removed.</p>
              <p class="mt-2">Type <strong>${job.name}</strong> to confirm:</p>
          `,
          icon: 'warning',
          input: 'text',
          inputPlaceholder: 'Enter job name...',
          showCancelButton: true,
          confirmButtonColor: '#d33',
          confirmButtonText: 'Delete',
          cancelButtonText: 'Cancel',
          reverseButtons: true,
          inputValidator: (value) => {
              if (!value) return 'You need to enter the job name!';
              if (value !== job.name) return 'The name does not match!';
          }
      });

      if (result.isConfirmed) {
        try {
          const response = await deleteJob(job.id);
          if(response.success){
            initialFetch();
            await Swal.fire(
              'Deleted!',
              'The job has been deleted.',
              'success'
            );
          } else {
            throw new Error(response.message || 'Delete failed');
          }
        } catch (error) {
          console.error(error);
          await Swal.fire(
            'Error!',
            error.message || 'Failed to delete job',
            'error'
          );
        }
      }
    };

    const renderStatusBadge = (status) => {
      const statusConfig = {
        published: {
          icon: <AiOutlineEye className="mr-1" />,
          color: "bg-green-100 text-green-800",
          label: "Published"
        },
        draft: {
          icon: <AiOutlineEyeInvisible className="mr-1" />,
          color: "bg-yellow-100 text-yellow-800",
          label: "Draft"
        },
        closed: {
          icon: <AiOutlineClose className="mr-1" />,
          color: "bg-red-100 text-red-800",
          label: "Closed"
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

    const renderJobType = (type) => {
      const typeConfig = {
        "full-time": { color: "bg-blue-100 text-blue-800", label: "Full-time" },
        "part-time": { color: "bg-purple-100 text-purple-800", label: "Part-time" },
        contract: { color: "bg-orange-100 text-orange-800", label: "Contract" },
        internship: { color: "bg-teal-100 text-teal-800", label: "Internship" },
        remote: { color: "bg-indigo-100 text-indigo-800", label: "Remote" }
      };

      const config = typeConfig[type] || { 
        color: "bg-gray-100 text-gray-800",
        label: type
      };

      return (
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.color}`}>
          {config.label}
        </span>
      );
    };

    const getActionOptions = (job) => {
      const statusActions = {
        draft: [
          {
            label: "Publish",
            icon: <AiOutlineEye className="text-green-600" />,
            onClick: (e) => {
              e.stopPropagation();
              handleAction(job.id, "published");
            },
            className: "text-green-700 hover:bg-green-50"
          }
        ],
        published: [
          {
            label: "Close",
            icon: <AiOutlineClose className="text-red-600" />,
            onClick: (e) => {
              e.stopPropagation();
              handleAction(job.id, "closed");
            },
            className: "text-red-700 hover:bg-red-50"
          }
        ],
        closed: [
          {
            label: "Reopen",
            icon: <AiOutlineCheck className="text-green-600" />,
            onClick: (e) => {
              e.stopPropagation();
              handleAction(job.id, "published");
            },
            className: "text-green-700 hover:bg-green-50"
          }
        ]
      };

      const actions = statusActions[job.status] || [];
      
      return [
        {
          label: "Edit",
          icon: <AiOutlineEdit className="text-blue-600" />,
          onClick: (e) => {
            e.stopPropagation();
            navigate(`/dashboard/company/job/${job.id}/update`);
          },
          className: "text-blue-700 hover:bg-blue-50"
        },
        ...actions,
        {
          label: "Delete",
          icon: <AiOutlineDelete className="text-red-600" />,
          onClick: (e) => handleDelete(job, e),
          className: "text-red-700 hover:bg-red-50"
        }
      ];
    };

    const formatSalary = (job) => {
      if (!job.salary?.amount) return "Negotiable";
      return `${job.salary.currency || 'PKR'} ${job.salary.amount.toLocaleString()}${job.salary.isNegotiable ? ' (Negotiable)' : ''}`;
    };

    return (
        <div className="p-4 md:p-8 bg-teal-50 min-h-screen">
            <ListHeader 
                name="Job Management" 
                description="Manage and review all job postings"
             
            />

               <ListFilters 
                  filters={filters}
                  filter={filter}
                  setFilter={setFilter}
                  searchQuery={searchQuery}
                  setSearchQuery={setSearchQuery}  
                  btnLabel="Add Job"
                  btnRoute="/dashboard/company/job/create"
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
                            ) : jobs?.length === 0 ? (
                                <ListNoRecords recordAs="job" colSpan={columns.length} />
                            ) : (
                                jobs?.map((job, index) => (
                                    <tr 
                                        key={`${job.id}-${index}`}  
                                        onClick={() => navigate(`/dashboard/company/job/${job.id}`)} 
                                        className="cursor-pointer hover:bg-gray-50 transition"
                                    >
                                        <td className="p-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                            {(page - 1) * itemsPerPage + index + 1}
                                        </td>
                                        <td className="p-4 whitespace-nowrap">
                                            <div className="flex items-center">
                                                <div className="flex-shrink-0 h-10 w-10 rounded-full bg-teal-100 flex items-center justify-center text-teal-800">
                                                    <BsBriefcase className="h-5 w-5" />
                                                </div>
                                                <div className="ml-4">
                                                    <div className="text-sm font-medium text-gray-900">
                                                        {job.name}
                                                    </div>
                                                    <div className="text-sm text-gray-500">
                                                        {job.company?.name || "No company"}
                                                    </div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="p-4 whitespace-nowrap text-sm text-gray-500">
                                            {renderJobType(job.jobType)}
                                        </td>
                                        <td className="p-4 whitespace-nowrap text-sm text-gray-500">
                                            <div className="flex items-center">
                                                <BsCurrencyDollar className="mr-1" />
                                                {formatSalary(job)}
                                            </div>
                                        </td>
                                        <td className="p-4 whitespace-nowrap text-sm text-gray-500">
                                            {job.location}
                                        </td>
                                        <td className="p-4 whitespace-nowrap text-sm text-gray-500">
                                            <div className="flex items-center">
                                                <BsCalendar className="mr-1" />
                                                {job.deadline ? new Date(job.deadline).toLocaleDateString() : "No deadline"}
                                            </div>
                                        </td>
                                        <td className="p-4 whitespace-nowrap text-sm text-gray-500">
                                            {renderStatusBadge(job.status)}
                                        </td>
                                        <td onClick={(e) => { e.preventDefault(); e.stopPropagation() }} className="p-4 whitespace-nowrap text-right text-sm font-medium">
                                            <div className="flex justify-end">
                                                <Dropdown
                                                    left
                                                    btnClasses="p-1 rounded-md hover:bg-gray-100 text-gray-400 hover:text-gray-600 focus:outline-none"
                                                    dropdownClasses="mt-1 w-48"
                                                    options={getActionOptions(job)}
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
                records={jobs} 
                recordAs="Jobs"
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

export default CompanyJob;