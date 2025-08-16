import { ErrorMessage, Field, Form, Formik } from "formik"
import { useEffect, useState } from "react"
import {
  BsBuildings,
  BsGlobe,
  BsCalendar,
  BsTools,
  BsCurrencyDollar,
  BsBoxSeam
} from "react-icons/bs"
import {
  AiOutlineSafety,
  AiOutlineClockCircle,
  AiOutlineCloseCircle,
  AiOutlineTool
} from "react-icons/ai"
import {
  HiOutlineLocationMarker,
  HiOutlineUserGroup
} from "react-icons/hi"
import * as Yup from "yup"
import Button from "../../../../../components/general/Button"
import { useParams, useNavigate, useLocation } from "react-router-dom"
import { createProject, getProjectById, updateProject } from "../../../../../api/projectAPIs"
import { useDispatch } from "react-redux"
import Swal from "sweetalert2"
import { getCompaniesAsOption } from "../../../../../api/companyAPIs"

const formatDateForInput = (date) => {
  if (!date) return ''
  const d = new Date(date)
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

const parseDateFromInput = (dateString) => {
  if (!dateString) return null
  const [year, month, day] = dateString.split('-')
  return new Date(year, month - 1, day)
}

const AdminProjectForm = () => {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const location = useLocation();
  const { id } = useParams()
  const [initialValues, setInitialValues] = useState({
    image: "",
    name: "",
    description: "",
    address: "",
    type: "",
    progress: 0,
    laborCount: 0,
    completionStatus: "not_started",
    approvalStatus: "approved",
    ownershipStatus: "owned",
    startDate: "",
    estimatedCompletionDate: "",
    notes: "",
    estimatedCost: 0,
    activeJobs: 0,
    materialNeeds: 0,
    owner: "",
    postedBy: "",
    latitude: "",
    longitude: "",
    budget: 0
  })
  const [imagePreview, setImagePreview] = useState("")
  const [loading, setLoading] = useState(true)
  const [mapCoords, setMapCoords] = useState({ lat: 0, lng: 0 })
  const [companies, setCompanies] = useState([])
  const isCreate = location.pathname == '/dashboard/admin/project/create';

  useEffect(() => {
    if (isCreate) {
      setLoading(false)
    } else {
      getProjectById(dispatch, id)
        .then(response => {
          if (response.project) {
            const project = response.project
            const formattedValues = {
              ...project,
              startDate: formatDateForInput(project.startDate),
              estimatedCompletionDate: formatDateForInput(project.estimatedCompletionDate)
            }
            setInitialValues(formattedValues)
            if (project.image) {
              setImagePreview(project.image)
            }
            if (project.latitude && project.longitude) {
              setMapCoords({
                lat: project.latitude,
                lng: project.longitude
              })
            }
          }
        })
        .catch(error => {
          console.error("Failed to fetch project:", error)
          Swal.fire('Error', 'Failed to load project data', 'error')
          navigate('/dashboard/admin/project')
        })
        .finally(() => {
          setLoading(false)
        })
    }

    getCompaniesAsOption().then(response => setCompanies(response.companies));
  }, [dispatch, id, navigate])

  useEffect(() => {
    return () => {
      // Clean up object URL when component unmounts
      if (imagePreview) {
        URL.revokeObjectURL(imagePreview)
      }
    }
  }, [imagePreview])

  const projectSchema = Yup.object().shape({
    name: Yup.string()
      .required('Name is required')
      .min(2, 'Name must be at least 2 characters')
      .max(100, 'Name must be less than 100 characters'),
    description: Yup.string()
      .max(1000, 'Description must be less than 1000 characters'),
    address: Yup.string()
      .max(200, 'Address must be less than 200 characters'),
    type: Yup.string()
      .max(50, 'Type must be less than 50 characters'),
    progress: Yup.number()
      .min(0, 'Progress must be at least 0')
      .max(100, 'Progress cannot exceed 100'),
    laborCount: Yup.number()
      .min(0, 'Labor count cannot be negative'),
    estimatedCost: Yup.number()
      .min(0, 'Cost cannot be negative'),
    activeJobs: Yup.number()
      .min(0, 'Active jobs cannot be negative'),
    materialNeeds: Yup.number()
      .min(0, 'Material needs cannot be negative'),
    budget: Yup.number()
      .min(0, 'Budget cannot be negative'),
    latitude: Yup.number()
      .min(-90, 'Latitude must be between -90 and 90')
      .max(90, 'Latitude must be between -90 and 90'),
    longitude: Yup.number()
      .min(-180, 'Longitude must be between -180 and 180')
      .max(180, 'Longitude must be between -180 and 180'),
    completionStatus: Yup.string()
      .oneOf(['not_started', 'in_progress', 'completed'], 'Invalid status'),
    approvalStatus: Yup.string()
      .oneOf(['pending', 'approved', 'rejected'], 'Invalid status'),
    ownershipStatus: Yup.string()
      .oneOf(['owned', 'on_sell'], 'Invalid status'),
    startDate: Yup.date()
      .nullable(),
    estimatedCompletionDate: Yup.date()
      .nullable()
      .when('startDate', (startDate, schema) => {
        if (startDate) {
          return schema.min(startDate, 'Completion date must be after start date')
        }
        return schema
      }),
    owner: Yup.string().required('Owner is required'),
    postedBy: Yup.string().required('Posted By is required'),
  })

  const handleSubmit = (values, { setSubmitting }) => {
    const formData = new FormData()

    Object.keys(values).forEach(key => {
      if (key !== 'image' && values[key] !== undefined && values[key] !== null) {
        if (key === 'startDate' || key === 'estimatedCompletionDate') {
          if (values[key]) {
            formData.append(key, parseDateFromInput(values[key]).toISOString())
          }
        } else {
          formData.append(key, values[key])
        }
      }
    })

    if (values.image instanceof File) {
      formData.append('image', values.image)
    }

    if (isCreate) {
      createProject(formData)
        .then(response => {
          if (response.success) {
            Swal.fire({
              title: 'Success!',
              text: 'Project created successfully',
              icon: 'success',
              confirmButtonText: 'OK'
            }).then(() => {
              navigate('/dashboard/admin/project')
            })
          } else {
            throw new Error(response.message || 'Creation failed')
          }
        })
        .catch(error => {
          console.error(error)
          Swal.fire({
            title: 'Error!',
            text: error.message || 'Failed to create project',
            icon: 'error',
            confirmButtonText: 'OK'
          })
        })
        .finally(() => {
          setSubmitting(false)
        })
    } else {
      updateProject(id, formData)
        .then(response => {
          if (response.success) {
            Swal.fire({
              title: 'Success!',
              text: 'Project updated successfully',
              icon: 'success',
              confirmButtonText: 'OK'
            }).then(() => {
              navigate('/dashboard/admin/project')
            })
          } else {
            throw new Error(response.message || 'Update failed')
          }
        })
        .catch(error => {
          console.error(error)
          Swal.fire({
            title: 'Error!',
            text: error.message || 'Failed to update project',
            icon: 'error',
            confirmButtonText: 'OK'
          })
        })
        .finally(() => {
          setSubmitting(false)
        })
    }
  }

  const handleImageChange = (event, setFieldValue) => {
    const file = event.currentTarget.files[0]
    if (file) {
      // Revoke previous object URL to prevent memory leaks
      if (imagePreview) {
        URL.revokeObjectURL(imagePreview)
      }

      setFieldValue("image", file)
      const previewUrl = URL.createObjectURL(file)
      setImagePreview(previewUrl)
    }
  }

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
    }

    const config = statusConfig[status] || statusConfig.pending

    return (
      <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${config.color}`}>
        {config.icon}
        {config.label}
      </span>
    )
  }

  const renderCompletionStatusBadge = (status) => {
    const statusConfig = {
      not_started: {
        color: "bg-gray-100 text-gray-800",
        label: "NOT STARTED"
      },
      in_progress: {
        color: "bg-blue-100 text-blue-800",
        label: "IN PROGRESS"
      },
      completed: {
        color: "bg-green-100 text-green-800",
        label: "COMPLETED"
      }
    }

    const config = statusConfig[status] || statusConfig.not_started

    return (
      <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${config.color}`}>
        {config.label}
      </span>
    )
  }

  if (loading) {
    return (
      <div className="p-4 md:p-8 bg-teal-50 min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-600"></div>
      </div>
    )
  }

  return (
    <div className="p-4 md:p-8 bg-teal-50 min-h-screen">
      <div className="bg-white rounded-xl shadow-lg overflow-hidden">
        {/* Header Section */}
        <div className="bg-gradient-to-r from-teal-600 to-teal-500 px-6 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-xl font-bold text-white">Update Project</h1>
            <p className="text-teal-100">Edit details for {initialValues.name || 'this project'}</p>
          </div>
          <button
            onClick={() => navigate('/dashboard/admin/project')}
            className="px-4 py-2 bg-white/20 hover:bg-white/30 text-white rounded-md transition-colors"
          >
            Back to Projects
          </button>
        </div>

        <Formik
          initialValues={{ ...initialValues }}
          validationSchema={projectSchema}
          enableReinitialize={true}
          onSubmit={handleSubmit}
        >
          {({ isSubmitting, setFieldValue, values }) => (
            <Form>
              <div className="p-6 space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  {/* Left Column - Image & Status */}
                  <div className="lg:col-span-1 space-y-6">
                    <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                      <h3 className="text-lg font-semibold text-gray-700 mb-4 flex items-center gap-2">
                        <BsBuildings className="text-teal-600" />
                        Project Image
                      </h3>

                      <div className="flex flex-col items-center">
                        {imagePreview ? (
                          <div className="relative group mb-4">
                            <img
                              src={imagePreview}
                              className="h-48 w-full rounded-lg object-cover border-2 border-gray-200 shadow-sm"
                              alt="Project Image"
                              onError={(e) => {
                                e.target.onerror = null
                                e.target.src = "https://cdn-icons-png.flaticon.com/512/10446/10446694.png"
                              }}
                            />
                          </div>
                        ) : (
                          <div className="h-48 w-full rounded-lg border-2 border-dashed border-gray-300 flex flex-col items-center justify-center bg-gray-50 text-gray-400 mb-4">
                            <svg className="h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                            <span className="mt-2 text-sm">Upload Image</span>
                          </div>
                        )}

                        <input
                          type="file"
                          id="image-upload"
                          accept="image/*"
                          onChange={(e) => handleImageChange(e, setFieldValue)}
                          className="hidden"
                        />
                        <button
                          type="button"
                          onClick={() => document.getElementById('image-upload').click()}
                          className="w-full py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500"
                        >
                          {imagePreview ? 'Change Image' : 'Upload Image'}
                        </button>
                      </div>
                    </div>

                    <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 space-y-4">
                      <div>
                        <h3 className="text-lg font-semibold text-gray-700 mb-2 flex items-center gap-2">
                          <AiOutlineSafety className="text-teal-600" />
                          Approval Status
                        </h3>
                        <Field
                          as="select"
                          name="approvalStatus"
                          className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-teal-500 focus:border-teal-500 sm:text-sm"
                        >
                          <option value="pending">Pending</option>
                          <option value="approved">Approved</option>
                          <option value="rejected">Rejected</option>
                        </Field>
                      </div>

                      <div>
                        <h3 className="text-lg font-semibold text-gray-700 mb-2 flex items-center gap-2">
                          <AiOutlineTool className="text-teal-600" />
                          Completion Status
                        </h3>
                        <Field
                          as="select"
                          name="completionStatus"
                          className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-teal-500 focus:border-teal-500 sm:text-sm"
                        >
                          <option value="not_started">Not Started</option>
                          <option value="in_progress">In Progress</option>
                          <option value="completed">Completed</option>
                        </Field>
                      </div>

                      <div>
                        <h3 className="text-lg font-semibold text-gray-700 mb-2 flex items-center gap-2">
                          <BsBuildings className="text-teal-600" />
                          Ownership Status
                        </h3>
                        <Field
                          as="select"
                          name="ownershipStatus"
                          className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-teal-500 focus:border-teal-500 sm:text-sm"
                        >
                          <option value="owned">Owned</option>
                          <option value="on_sell">On Sell</option>
                        </Field>
                      </div>

                      <div>
                        <h3 className="text-lg font-semibold text-gray-700 mb-2 flex items-center gap-2">
                          <BsBuildings className="text-teal-600" />
                          Owner
                        </h3>
                        <Field
                          as="select"
                          name="owner"
                          className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-teal-500 focus:border-teal-500 sm:text-sm"
                        >
                          <option value="">Select Owner</option>
                          {companies.map(company => (
                            <option value={company.value}>{company.label}</option>
                          ))}
                        </Field>
                        <ErrorMessage
                          name="owner"
                          component="div"
                          className="text-red-500 text-xs mt-1"
                        />
                      </div>

                      <div>
                        <h3 className="text-lg font-semibold text-gray-700 mb-2 flex items-center gap-2">
                          <BsBuildings className="text-teal-600" />
                          Posted By
                        </h3>
                        <Field
                          as="select"
                          name="postedBy"
                          className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-teal-500 focus:border-teal-500 sm:text-sm"
                        >
                          <option value="">Select Posted By</option>
                          {companies.map(company => (
                            <option value={company.value}>{company.label}</option>
                          ))}
                        </Field>
                        <ErrorMessage
                          name="postedBy"
                          component="div"
                          className="text-red-500 text-xs mt-1"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Right Column - Form Fields */}
                  <div className="lg:col-span-2 space-y-6">
                    {/* Project Details Section */}
                    <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                      <h3 className="text-lg font-semibold text-gray-700 mb-4 flex items-center gap-2">
                        <BsBuildings className="text-teal-600" />
                        Project Details
                      </h3>

                      <div className="space-y-4">
                        <div className="space-y-2">
                          <label className="block text-sm font-medium text-gray-700">
                            Project Name <span className="text-red-500">*</span>
                          </label>
                          <Field
                            name="name"
                            type="text"
                            className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-teal-500 focus:border-teal-500 sm:text-sm"
                          />
                          <ErrorMessage
                            name="name"
                            component="div"
                            className="text-red-500 text-xs mt-1"
                          />
                        </div>

                        <div className="space-y-2">
                          <label className="block text-sm font-medium text-gray-700">
                            Description
                          </label>
                          <Field
                            name="description"
                            as="textarea"
                            rows={3}
                            className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-teal-500 focus:border-teal-500 sm:text-sm"
                          />
                          <ErrorMessage
                            name="description"
                            component="div"
                            className="text-red-500 text-xs mt-1"
                          />
                        </div>

                        <div className="space-y-2">
                          <label className="block text-sm font-medium text-gray-700">
                            Project Type
                          </label>
                          <Field
                            name="type"
                            type="text"
                            className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-teal-500 focus:border-teal-500 sm:text-sm"
                          />
                          <ErrorMessage
                            name="type"
                            component="div"
                            className="text-red-500 text-xs mt-1"
                          />
                        </div>

                        <div className="space-y-2">
                          <label className="block text-sm font-medium text-gray-700">
                            Special Notes
                          </label>
                          <Field
                            name="notes"
                            as="textarea"
                            rows={2}
                            className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-teal-500 focus:border-teal-500 sm:text-sm"
                          />
                          <ErrorMessage
                            name="notes"
                            component="div"
                            className="text-red-500 text-xs mt-1"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Project Metrics Section */}
                    <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                      <h3 className="text-lg font-semibold text-gray-700 mb-4 flex items-center gap-2">
                        <BsTools className="text-teal-600" />
                        Project Metrics
                      </h3>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <label className="block text-sm font-medium text-gray-700">
                            Progress (%)
                          </label>
                          <Field
                            name="progress"
                            type="number"
                            min="0"
                            max="100"
                            className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-teal-500 focus:border-teal-500 sm:text-sm"
                          />
                          <ErrorMessage
                            name="progress"
                            component="div"
                            className="text-red-500 text-xs mt-1"
                          />
                        </div>

                        <div className="space-y-2">
                          <label className="block text-sm font-medium text-gray-700">
                            Labor Count
                          </label>
                          <Field
                            name="laborCount"
                            type="number"
                            min="0"
                            className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-teal-500 focus:border-teal-500 sm:text-sm"
                          />
                          <ErrorMessage
                            name="laborCount"
                            component="div"
                            className="text-red-500 text-xs mt-1"
                          />
                        </div>

                        <div className="space-y-2">
                          <label className="block text-sm font-medium text-gray-700">
                            Active Jobs
                          </label>
                          <Field
                            name="activeJobs"
                            type="number"
                            min="0"
                            className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-teal-500 focus:border-teal-500 sm:text-sm"
                          />
                          <ErrorMessage
                            name="activeJobs"
                            component="div"
                            className="text-red-500 text-xs mt-1"
                          />
                        </div>

                        <div className="space-y-2">
                          <label className="block text-sm font-medium text-gray-700">
                            Material Needs
                          </label>
                          <Field
                            name="materialNeeds"
                            type="number"
                            min="0"
                            className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-teal-500 focus:border-teal-500 sm:text-sm"
                          />
                          <ErrorMessage
                            name="materialNeeds"
                            component="div"
                            className="text-red-500 text-xs mt-1"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Financial & Location Section */}
                    <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                      <h3 className="text-lg font-semibold text-gray-700 mb-4 flex items-center gap-2">
                        <BsCurrencyDollar className="text-teal-600" />
                        Financial & Location
                      </h3>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <label className="block text-sm font-medium text-gray-700">
                            Estimated Cost ($)
                          </label>
                          <Field
                            name="estimatedCost"
                            type="number"
                            min="0"
                            step="0.01"
                            className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-teal-500 focus:border-teal-500 sm:text-sm"
                          />
                          <ErrorMessage
                            name="estimatedCost"
                            component="div"
                            className="text-red-500 text-xs mt-1"
                          />
                        </div>

                        <div className="space-y-2">
                          <label className="block text-sm font-medium text-gray-700">
                            Budget ($)
                          </label>
                          <Field
                            name="budget"
                            type="number"
                            min="0"
                            step="0.01"
                            className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-teal-500 focus:border-teal-500 sm:text-sm"
                          />
                          <ErrorMessage
                            name="budget"
                            component="div"
                            className="text-red-500 text-xs mt-1"
                          />
                        </div>

                        <div className="space-y-2">
                          <label className="block text-sm font-medium text-gray-700">
                            Start Date
                          </label>
                          <Field
                            name="startDate"
                            type="date"
                            className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-teal-500 focus:border-teal-500 sm:text-sm"
                          />
                          <ErrorMessage
                            name="startDate"
                            component="div"
                            className="text-red-500 text-xs mt-1"
                          />
                        </div>

                        <div className="space-y-2">
                          <label className="block text-sm font-medium text-gray-700">
                            Estimated Completion
                          </label>
                          <Field
                            name="estimatedCompletionDate"
                            type="date"
                            className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-teal-500 focus:border-teal-500 sm:text-sm"
                          />
                          <ErrorMessage
                            name="estimatedCompletionDate"
                            component="div"
                            className="text-red-500 text-xs mt-1"
                          />
                        </div>

                        <div className="space-y-2">
                          <label className="block text-sm font-medium text-gray-700">
                            Address
                          </label>
                          <Field
                            name="address"
                            as="textarea"
                            rows={2}
                            className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-teal-500 focus:border-teal-500 sm:text-sm"
                          />
                          <ErrorMessage
                            name="address"
                            component="div"
                            className="text-red-500 text-xs mt-1"
                          />
                        </div>

                        <div className="space-y-2">
                          <label className="block text-sm font-medium text-gray-700">
                            Latitude
                          </label>
                          <Field
                            name="latitude"
                            type="number"
                            step="any"
                            className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-teal-500 focus:border-teal-500 sm:text-sm"
                          />
                          <ErrorMessage
                            name="latitude"
                            component="div"
                            className="text-red-500 text-xs mt-1"
                          />
                        </div>

                        <div className="space-y-2">
                          <label className="block text-sm font-medium text-gray-700">
                            Longitude
                          </label>
                          <Field
                            name="longitude"
                            type="number"
                            step="any"
                            className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-teal-500 focus:border-teal-500 sm:text-sm"
                          />
                          <ErrorMessage
                            name="longitude"
                            component="div"
                            className="text-red-500 text-xs mt-1"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Form Actions */}
                <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200">
                  <button
                    type="button"
                    onClick={() => navigate('/dashboard/admin/project')}
                    className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500"
                  >
                    Cancel
                  </button>
                  <Button
                    type="submit"
                    text={isSubmitting ? 'Saving...' : 'Save Changes'}
                    disabled={isSubmitting}
                    customClasses="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-teal-600 hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500"
                  />
                </div>
              </div>
            </Form>
          )}
        </Formik>
      </div>
    </div>
  )
}

export default AdminProjectForm