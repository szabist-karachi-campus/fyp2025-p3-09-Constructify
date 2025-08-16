import { ErrorMessage, Field, Form, Formik, FieldArray } from "formik";
import { useEffect, useState } from "react";
import * as Yup from "yup";
import Button from "../../../../../components/general/Button";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { createJob, getJobById, updateJob } from "../../../../../api/jobAPIs";
import { useDispatch } from "react-redux";
import Swal from "sweetalert2";
import { getProjectsAsOption } from "../../../../../api/projectAPIs";

const CompanyJobForm = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const location = useLocation();
    const { id } = useParams();
    const [initialValues, setInitialValues] = useState({
        name: "",
        company: "",
        project: "",
        description: "",
        requirements: [""],
        location: "",
        jobType: "",
        salary: {
            amount: "",
            currency: "PKR",
            isNegotiable: false
        },
        category: "",
        skillsRequired: [],
        status: "draft",
        deadline: ""
    });
    const [loading, setLoading] = useState(true);
    const [projects, setProjects] = useState([]);
    const isCreate = location.pathname === '/dashboard/company/job/create';

   useEffect(() => {
    if (isCreate) {
        setLoading(false);
    } else {
        getJobById(dispatch, id)
            .then(response => {
                if (response.job) {
                    const requirements = response.job.requirements && response.job.requirements.length > 0
                        ? response.job.requirements
                        : [""];

                    const formattedDeadline = response.job.deadline 
                        ? new Date(response.job.deadline).toISOString().split('T')[0]
                        : "";

                    setInitialValues({
                        ...response.job,
                        requirements,
                        deadline: formattedDeadline,
                        project: response.job.project.id,
                        company: response.job.company.id
                    });
                }
            })
                .catch(error => {
                    console.error("Failed to fetch job:", error);
                    Swal.fire('Error', 'Failed to load job data', 'error');
                    navigate('/dashboard/company/job');
                })
                .finally(() => {
                    setLoading(false);
                });
        }

        getProjectsAsOption().then(response => setProjects(response.projects));
    }, [dispatch, id, navigate, isCreate]);

    const jobSchema = Yup.object().shape({
        name: Yup.string()
            .required('Job title is required')
            .min(3, 'Job title must be at least 3 characters')
            .max(100, 'Job title must be less than 100 characters'),
        project: Yup.string().required('Project is required'),
        description: Yup.string()
            .required('Description is required')
            .min(20, 'Description must be at least 20 characters'),
        requirements: Yup.array()
            .of(Yup.string().required('Requirement cannot be empty'))
            .min(1, 'At least one requirement is required'),
        location: Yup.string().required('Location is required'),
        jobType: Yup.string()
            .required('Job type is required')
            .oneOf(["full-time", "part-time", "contract", "internship", "remote"], "Invalid job type"),
        salary: Yup.object().shape({
            amount: Yup.number()
                .nullable()
                .transform((value, originalValue) => 
                    originalValue === "" ? null : value
                )
                .when('isNegotiable', {
                    is: false,
                    then: schema => schema
                        .required('Salary amount is required when not negotiable')
                        .positive('Salary must be positive')
                }),
            currency: Yup.string().required('Currency is required'),
            isNegotiable: Yup.boolean()
        }),
        category: Yup.string().required('Category is required'),
        status: Yup.string()
            .required('Status is required')
            .oneOf(["draft", "published", "closed"], "Invalid status"),
        deadline: Yup.date()
            .nullable()
            .transform((value, originalValue) => {
                return originalValue === "" ? null : new Date(originalValue);
            })
            .min(new Date(), 'Deadline must be in the future')
    });

    const handleSubmit = (values, { setSubmitting }) => {
        const submissionData = {
            ...values,
            requirements: values.requirements.filter(req => req.trim() !== ''),
            salary: {
                ...values.salary,
                amount: values.salary.isNegotiable ? null : values.salary.amount
            },
            deadline: values.deadline ? new Date(values.deadline).toISOString() : null
        };

        if (isCreate) {
            createJob(submissionData)
                .then(response => {
                    if (response.success) {
                        Swal.fire({
                            title: 'Success!',
                            text: 'Job created successfully',
                            icon: 'success',
                            confirmButtonText: 'OK'
                        }).then(() => {
                            navigate('/dashboard/company/job');
                        });
                    } else {
                        throw new Error(response.message || 'Creation failed');
                    }
                })
                .catch(error => {
                    console.error(error);
                    Swal.fire({
                        title: 'Error!',
                        text: error.message || 'Failed to create job',
                        icon: 'error',
                        confirmButtonText: 'OK'
                    });
                })
                .finally(() => {
                    setSubmitting(false);
                });
        } else {
            updateJob(id, submissionData)
                .then(response => {
                    if (response.success) {
                        Swal.fire({
                            title: 'Success!',
                            text: 'Job updated successfully',
                            icon: 'success',
                            confirmButtonText: 'OK'
                        }).then(() => {
                            navigate('/dashboard/company/job');
                        });
                    } else {
                        throw new Error(response.message || 'Update failed');
                    }
                })
                .catch(error => {
                    console.error(error);
                    Swal.fire({
                        title: 'Error!',
                        text: error.message || 'Failed to update job',
                        icon: 'error',
                        confirmButtonText: 'OK'
                    });
                })
                .finally(() => {
                    setSubmitting(false);
                });
        }
    };

    const addRequirement = (values, setFieldValue) => {
        setFieldValue('requirements', [...values.requirements, ""]);
    };

    const removeRequirement = (values, setFieldValue, index) => {
        const newRequirements = values.requirements.filter((_, i) => i !== index);
        setFieldValue('requirements', newRequirements.length > 0 ? newRequirements : [""]);
    };

    const updateRequirement = (values, setFieldValue, index, value) => {
        const newRequirements = [...values.requirements];
        newRequirements[index] = value;
        setFieldValue('requirements', newRequirements);
    };

    if (loading) {
        return (
            <div className="p-4 md:p-8 bg-teal-50 min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-600"></div>
            </div>
        );
    }

    return (
        <div className="p-4 md:p-8 bg-teal-50 min-h-screen">
            <div className="bg-white rounded-xl shadow-lg overflow-hidden">
                <div className="bg-gradient-to-r from-teal-600 to-teal-500 px-6 py-4 flex justify-between items-center">
                    <div>
                        <h1 className="text-xl font-bold text-white">{`${isCreate ? 'Create' : 'Update'} Job`}</h1>
                        <p className="text-teal-100">{`${isCreate ? 'Add' : 'Edit'} details for ${initialValues.name || 'this job'}`}</p>
                    </div>
                    <button
                        onClick={() => navigate('/dashboard/company/job')}
                        className="px-4 py-2 bg-white/20 hover:bg-white/30 text-white rounded-md transition-colors"
                    >
                        Back to Jobs
                    </button>
                </div>

                <Formik
                    initialValues={initialValues}
                    validationSchema={jobSchema}
                    enableReinitialize={true}
                    onSubmit={handleSubmit}
                >
                    {({ isSubmitting, setFieldValue, values }) => (
                        <Form>
                            <div className="p-6 space-y-6">
                                <div className="grid grid-cols-1 gap-8">
                                    {/* Job Details Section */}
                                    <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                                        <h3 className="text-lg font-semibold text-gray-700 mb-4">
                                            Basic Information
                                        </h3>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div className="space-y-2">
                                                <label className="block text-sm font-medium text-gray-700">
                                                    Job Title <span className="text-red-500">*</span>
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
                                                    Project <span className="text-red-500">*</span>
                                                </label>
                                                <Field
                                                    as="select"
                                                    name="project"
                                                    className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-teal-500 focus:border-teal-500 sm:text-sm"
                                                >
                                                    <option value="">Select Project</option>
                                                    {projects.map(project => (
                                                        <option key={project.value} value={project.value}>
                                                            {project.label}
                                                        </option>
                                                    ))}
                                                </Field>
                                                <ErrorMessage
                                                    name="project"
                                                    component="div"
                                                    className="text-red-500 text-xs mt-1"
                                                />
                                            </div>

                                            <div className="space-y-2">
                                                <label className="block text-sm font-medium text-gray-700">
                                                    Job Type <span className="text-red-500">*</span>
                                                </label>
                                                <Field
                                                    as="select"
                                                    name="jobType"
                                                    className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-teal-500 focus:border-teal-500 sm:text-sm"
                                                >
                                                    <option value="">Select Job Type</option>
                                                    <option value="full-time">Full-time</option>
                                                    <option value="part-time">Part-time</option>
                                                    <option value="contract">Contract</option>
                                                    <option value="internship">Internship</option>
                                                    <option value="remote">Remote</option>
                                                </Field>
                                                <ErrorMessage
                                                    name="jobType"
                                                    component="div"
                                                    className="text-red-500 text-xs mt-1"
                                                />
                                            </div>

                                            <div className="space-y-2">
                                                <label className="block text-sm font-medium text-gray-700">
                                                    Location <span className="text-red-500">*</span>
                                                </label>
                                                <Field
                                                    name="location"
                                                    type="text"
                                                    className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-teal-500 focus:border-teal-500 sm:text-sm"
                                                />
                                                <ErrorMessage
                                                    name="location"
                                                    component="div"
                                                    className="text-red-500 text-xs mt-1"
                                                />
                                            </div>

                                            <div className="space-y-2">
                                                <label className="block text-sm font-medium text-gray-700">
                                                    Category <span className="text-red-500">*</span>
                                                </label>
                                                <Field
                                                    name="category"
                                                    type="text"
                                                    className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-teal-500 focus:border-teal-500 sm:text-sm"
                                                />
                                                <ErrorMessage
                                                    name="category"
                                                    component="div"
                                                    className="text-red-500 text-xs mt-1"
                                                />
                                            </div>

                                            <div className="space-y-2">
                                                <label className="block text-sm font-medium text-gray-700">
                                                    Status <span className="text-red-500">*</span>
                                                </label>
                                                <Field
                                                    as="select"
                                                    name="status"
                                                    className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-teal-500 focus:border-teal-500 sm:text-sm"
                                                >
                                                    <option value="draft">Draft</option>
                                                    <option value="published">Published</option>
                                                    <option value="closed">Closed</option>
                                                </Field>
                                                <ErrorMessage
                                                    name="status"
                                                    component="div"
                                                    className="text-red-500 text-xs mt-1"
                                                />
                                            </div>

                                            <div className="space-y-2">
                                                <label className="block text-sm font-medium text-gray-700">
                                                    Deadline
                                                </label>
                                                <Field
                                                    name="deadline"
                                                    type="date"
                                                    className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-teal-500 focus:border-teal-500 sm:text-sm"
                                                    min={new Date().toISOString().split('T')[0]}
                                                />
                                                <ErrorMessage
                                                    name="deadline"
                                                    component="div"
                                                    className="text-red-500 text-xs mt-1"
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    {/* Salary Information Section */}
                                    <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                                        <h3 className="text-lg font-semibold text-gray-700 mb-4">
                                            Salary Information
                                        </h3>

                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                            <div className="space-y-2">
                                                <label className="block text-sm font-medium text-gray-700">
                                                    Amount
                                                </label>
                                                <Field
                                                    name="salary.amount"
                                                    type="number"
                                                    disabled={values.salary.isNegotiable}
                                                    className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-teal-500 focus:border-teal-500 sm:text-sm disabled:bg-gray-100"
                                                />
                                                <ErrorMessage
                                                    name="salary.amount"
                                                    component="div"
                                                    className="text-red-500 text-xs mt-1"
                                                />
                                            </div>

                                            <div className="space-y-2">
                                                <label className="block text-sm font-medium text-gray-700">
                                                    Currency
                                                </label>
                                                <Field
                                                    as="select"
                                                    name="salary.currency"
                                                    className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-teal-500 focus:border-teal-500 sm:text-sm"
                                                >
                                                    <option value="PKR">PKR (Rs)</option>
                                                    <option value="USD">USD ($)</option>
                                                    <option value="EUR">EUR (€)</option>
                                                    <option value="GBP">GBP (£)</option>
                                                    <option value="JPY">JPY (¥)</option>
                                                </Field>
                                                <ErrorMessage
                                                    name="salary.currency"
                                                    component="div"
                                                    className="text-red-500 text-xs mt-1"
                                                />
                                            </div>

                                            <div className="space-y-2 flex items-end">
                                                <div className="flex items-center h-10">
                                                    <Field
                                                        name="salary.isNegotiable"
                                                        type="checkbox"
                                                        className="h-4 w-4 text-teal-600 focus:ring-teal-500 border-gray-300 rounded"
                                                    />
                                                    <label className="ml-2 block text-sm font-medium text-gray-700">
                                                        Salary is negotiable
                                                    </label>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Description Section */}
                                    <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                                        <h3 className="text-lg font-semibold text-gray-700 mb-4">
                                            Job Description <span className="text-red-500">*</span>
                                        </h3>
                                        <Field
                                            as="textarea"
                                            name="description"
                                            rows="6"
                                            className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-teal-500 focus:border-teal-500 sm:text-sm"
                                        />
                                        <ErrorMessage
                                            name="description"
                                            component="div"
                                            className="text-red-500 text-xs mt-1"
                                        />
                                    </div>

                                    {/* Requirements Section */}
                                    <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                                        <h3 className="text-lg font-semibold text-gray-700 mb-4">
                                            Requirements <span className="text-red-500">*</span>
                                        </h3>

                                        {values.requirements.map((requirement, index) => (
                                            <div key={index} className="flex items-start mb-3">
                                                <div className="flex-grow mr-2">
                                                    <Field
                                                        name={`requirements.${index}`}
                                                        type="text"
                                                        value={requirement}
                                                        onChange={(e) => updateRequirement(values, setFieldValue, index, e.target.value)}
                                                        className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-teal-500 focus:border-teal-500 sm:text-sm"
                                                    />
                                                    <ErrorMessage
                                                        name={`requirements.${index}`}
                                                        component="div"
                                                        className="text-red-500 text-xs mt-1"
                                                    />
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() => removeRequirement(values, setFieldValue, index)}
                                                    className="mt-1 px-3 py-1 bg-red-100 text-red-600 rounded-md hover:bg-red-200"
                                                    disabled={values.requirements.length <= 1}
                                                >
                                                    Remove
                                                </button>
                                            </div>
                                        ))}

                                        <button
                                            type="button"
                                            onClick={() => addRequirement(values, setFieldValue)}
                                            className="mt-2 px-3 py-1 bg-teal-100 text-teal-700 rounded-md hover:bg-teal-200"
                                        >
                                            Add Requirement
                                        </button>
                                    </div>

                                    {/* Skills Section */}
                                    <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                                        <h3 className="text-lg font-semibold text-gray-700 mb-4">
                                            Skills Required
                                        </h3>

                                        <FieldArray name="skillsRequired">
                                            {({ push, remove, form }) => (
                                                <div>
                                                    {form.values.skillsRequired.map((skill, index) => (
                                                        <div key={index} className="flex items-center mb-2">
                                                            <Field
                                                                name={`skillsRequired.${index}`}
                                                                type="text"
                                                                className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-teal-500 focus:border-teal-500 sm:text-sm"
                                                            />
                                                            <button
                                                                type="button"
                                                                onClick={() => remove(index)}
                                                                className="ml-2 px-3 py-1 bg-red-100 text-red-600 rounded-md hover:bg-red-200"
                                                            >
                                                                Remove
                                                            </button>
                                                        </div>
                                                    ))}

                                                    <button
                                                        type="button"
                                                        onClick={() => push("")}
                                                        className="mt-2 px-3 py-1 bg-teal-100 text-teal-700 rounded-md hover:bg-teal-200"
                                                    >
                                                        Add Skill
                                                    </button>
                                                </div>
                                            )}
                                        </FieldArray>
                                    </div>
                                </div>

                                {/* Form Actions */}
                                <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200">
                                    <button
                                        type="button"
                                        onClick={() => navigate('/dashboard/company/job')}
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
    );
};

export default CompanyJobForm;