import { ErrorMessage, Field, Form, Formik } from "formik"
import { useEffect, useState } from "react"
import { BsPerson, BsEnvelope, BsPhone } from "react-icons/bs"
import * as Yup from "yup"
import Button from "../../../../../components/general/Button"
import { useParams, useNavigate, useLocation } from "react-router-dom"
import { createUser, getUserById, updateUser } from "../../../../../api/userAPIs"
import { useDispatch } from "react-redux"
import Swal from "sweetalert2"
import { getCompaniesAsOption } from "../../../../../api/companyAPIs"

const AdminUserForm = () => {
    const dispatch = useDispatch()
    const navigate = useNavigate()
    const location = useLocation();
    const { id } = useParams()
    const [initialValues, setInitialValues] = useState({
        image: "",
        name: "",
        email: "",
        phone: "",
        companyId: "",
        verified: false
    })
    const [imagePreview, setImagePreview] = useState("")
    const [loading, setLoading] = useState(true)
    const [companies, setCompanies] = useState([])
    const isCreate = location.pathname == '/dashboard/admin/user/create';

    useEffect(() => { 
        if (isCreate) {
            setLoading(false)
        } else{
            getUserById(dispatch, id)
                .then(response => {
                    if (response.user) {
                        setInitialValues(response.user)
                        if (response.user.image) {
                            setImagePreview(response.user.image)
                        }
                    }
                })
                .catch(error => {
                    console.error("Failed to fetch user:", error)
                    Swal.fire('Error', 'Failed to load user data', 'error')
                    navigate('/dashboard/admin/user')
                })
                .finally(() => {
                    setLoading(false)
                })
            }
            getCompaniesAsOption().then(response => setCompanies(response.companies));
    }, [dispatch, id, navigate])

    const userSchema = Yup.object().shape({
        name: Yup.string()
            .required('Name is required')
            .min(2, 'Name must be at least 2 characters')
            .max(50, 'Name must be less than 50 characters'),
        email: Yup.string()
            .email('Invalid email')
            .required('Email is required'),
        phone: Yup.string()
            .required('Phone is required')
            .matches(/^[0-9]{10,15}$/, 'Phone number is not valid'),
        companyId: Yup.string()
            .nullable(),
        verified: Yup.boolean()
    })

    const handleSubmit = (values, { setSubmitting }) => {
        // const formData = new FormData()
        
        // Object.keys(values).forEach(key => {
        //     if (key === 'image' && values[key] instanceof File) {
        //         formData.append('image', values.image)
        //     } else if (values[key] !== undefined && values[key] !== null) {
        //         formData.append(key, values[key])
        //     }
        // })

        // updateUser(id, formData, {
        //     headers: {
        //         'Content-Type': 'multipart/form-data'
        //     }
        // })

        const formData = new FormData();

        Object.keys(values).forEach(key => {
            if (key !== 'image' && values[key] !== undefined && values[key] !== null) {
                formData.append(key, values[key]);
            }
        });

        if (values.image instanceof File) {
            formData.append('image', values.image);
        }


        if (isCreate) {
            createUser(formData)
                .then(response => {
                    if (response.success) {
                        Swal.fire({
                            title: 'Success!',
                            text: 'User created successfully',
                            icon: 'success',
                            confirmButtonText: 'OK'
                        }).then(() => {
                            navigate('/dashboard/admin/user')
                        })
                    } else {
                        throw new Error(response.message || 'Creation failed')
                    }
                })
                .catch(error => {
                    console.error(error)
                    Swal.fire({
                        title: 'Error!',
                        text: error.message || 'Failed to create user',
                        icon: 'error',
                        confirmButtonText: 'OK'
                    })
                })
                .finally(() => {
                    setSubmitting(false)
                })
        } else {
            updateUser(id, formData)
            .then(response => {
                if (response.success) {
                    Swal.fire({
                        title: 'Success!',
                        text: 'User updated successfully',
                        icon: 'success',
                        confirmButtonText: 'OK'
                    }).then(() => {
                        navigate('/dashboard/admin/user')
                    })
                } else {
                    throw new Error(response.message || 'Update failed')
                }
            })
            .catch(error => {
                console.error(error)
                Swal.fire({
                    title: 'Error!',
                    text: error.message || 'Failed to update user',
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
            setFieldValue("image", file)
            const previewUrl = URL.createObjectURL(file)
            setImagePreview(previewUrl)
            
            return () => URL.revokeObjectURL(previewUrl)
        }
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
                        <h1 className="text-xl font-bold text-white">{`${isCreate ? 'Create' : 'Update'} User`}</h1>
                        <p className="text-teal-100">{`${isCreate ? 'Add' : 'Edit'} details for ${initialValues.name || 'this user'}`}</p>
                    </div>
                    <button 
                        onClick={() => navigate('/dashboard/admin/user')}
                        className="px-4 py-2 bg-white/20 hover:bg-white/30 text-white rounded-md transition-colors"
                    >
                        Back to Users
                    </button>
                </div>

                <Formik
                    initialValues={{...initialValues}}
                    validationSchema={userSchema}
                    enableReinitialize={true}
                    onSubmit={handleSubmit}
                >
                    {({ isSubmitting, setFieldValue, values }) => (
                        <Form>
                            <div className="p-6 space-y-6">
                                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                                    {/* Left Column - Image */}
                                    <div className="lg:col-span-1 space-y-6">
                                        <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                                            <h3 className="text-lg font-semibold text-gray-700 mb-4 flex items-center gap-2">
                                                <BsPerson className="text-teal-600" />
                                                Profile Picture
                                            </h3>
                                            
                                            <div className="flex flex-col items-center">
                                                {imagePreview ? (
                                                    <div className="relative group mb-4">
                                                        <img 
                                                            src={imagePreview}
                                                            className="h-48 w-48 rounded-lg object-cover border-2 border-gray-200 shadow-sm"
                                                            alt="User Profile"
                                                            onError={(e) => {
                                                                e.target.onerror = null
                                                                e.target.src = "https://cdn-icons-png.flaticon.com/512/10446/10446694.png"
                                                            }}
                                                        />
                                                    </div>
                                                ) : (
                                                    <div className="h-48 w-48 rounded-lg border-2 border-dashed border-gray-300 flex flex-col items-center justify-center bg-gray-50 text-gray-400 mb-4">
                                                        <svg className="h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                                        </svg>
                                                        <span className="mt-2 text-sm">Upload Photo</span>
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

                                        <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                                            <h3 className="text-lg font-semibold text-gray-700 mb-4 flex items-center gap-2">
                                                <BsPerson className="text-teal-600" />
                                                Account Status
                                            </h3>
                                            <div className="flex items-center justify-between">
                                                <label className="block text-sm font-medium text-gray-700">
                                                    Verified Account
                                                </label>
                                                <Field
                                                    name="verified"
                                                    type="checkbox"
                                                    className="h-4 w-4 text-teal-600 focus:ring-teal-500 border-gray-300 rounded"
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    {/* Right Column - Form Fields */}
                                    <div className="lg:col-span-2 space-y-6">
                                        {/* Personal Details Section */}
                                        <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                                            <h3 className="text-lg font-semibold text-gray-700 mb-4 flex items-center gap-2">
                                                <BsPerson className="text-teal-600" />
                                                Personal Details
                                            </h3>
                                            
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                <div className="space-y-2">
                                                    <label className="block text-sm font-medium text-gray-700">
                                                        Full Name <span className="text-red-500">*</span>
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
                                                        Email <span className="text-red-500">*</span>
                                                    </label>
                                                    <div className="relative">
                                                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                                            <BsEnvelope className="h-5 w-5 text-gray-400" />
                                                        </div>
                                                        <Field
                                                            name="email"
                                                            type="email"
                                                            className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-teal-500 focus:border-teal-500 sm:text-sm"
                                                        />
                                                    </div>
                                                    <ErrorMessage
                                                        name="email"
                                                        component="div"
                                                        className="text-red-500 text-xs mt-1"
                                                    />
                                                </div>

                                                <div className="space-y-2">
                                                    <label className="block text-sm font-medium text-gray-700">
                                                        Phone <span className="text-red-500">*</span>
                                                    </label>
                                                    <div className="relative">
                                                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                                            <BsPhone className="h-5 w-5 text-gray-400" />
                                                        </div>
                                                        <Field
                                                            name="phone"
                                                            type="tel"
                                                            className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-teal-500 focus:border-teal-500 sm:text-sm"
                                                        />
                                                    </div>
                                                    <ErrorMessage
                                                        name="phone"
                                                        component="div"
                                                        className="text-red-500 text-xs mt-1"
                                                    />
                                                </div>

                                                <div className="space-y-2">
                                                    <label className="block text-sm font-medium text-gray-700">
                                                        Company ID
                                                    </label>
                                                    <Field
                                                        as="select"
                                                        name="companyId"
                                                        type="text"
                                                        className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-teal-500 focus:border-teal-500 sm:text-sm"
                                                    >
                                                        <option value={null}>Select Company</option>
                                                        {companies.map(company => (
                                                            <option value={company.value}>{company.label}</option>
                                                        ))}
                                                    </Field>
                                                    <ErrorMessage
                                                        name="companyId"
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
                                        onClick={() => navigate('/dashboard/admin/user')}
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

export default AdminUserForm