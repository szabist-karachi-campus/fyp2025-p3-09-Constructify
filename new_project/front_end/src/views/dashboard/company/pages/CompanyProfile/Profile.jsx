import { useParams } from "react-router-dom";
import Image from "../../../../../assets/profile-bg-image/bg.jpg";
import { useDispatch } from "react-redux";
import { useEffect, useState } from "react";
import { AiOutlineSafety } from "react-icons/ai";
import { BsBuildings } from "react-icons/bs";
import { HiOutlinePhone } from "react-icons/hi";
import { getCompanyProfile, updateCompanyPassword, updateCompanyProfile } from "../../../../../api/companyAPIs";
import { ErrorMessage, Field, Form, Formik } from "formik";
import Button from "../../../../../components/general/Button";
import * as Yup from 'yup';
import { saveObjectToLocalStorage } from "../../../../../helpers/localStorageFile";
import { saveCompany } from "../../../../../stores/slices/companySlice";

const profileDetailsSchema = Yup.object().shape({
  name: Yup.string()
    .required('Company name is required')
    .min(2, 'Name must be at least 2 characters')
    .max(50, 'Name must be less than 50 characters'),
  phone: Yup.string()
    .required('Phone is required')
    .matches(/^[0-9]{10,15}$/, 'Phone must be 10-15 digits'),
  image: Yup.mixed()
    .nullable()
});

const passwordSchema = Yup.object().shape({
  currentPassword: Yup.string()
    .required('Current password is required')
    .min(8, 'Password must be at least 8 characters'),
  newPassword: Yup.string()
    .required('New password is required')
    .min(8, 'Password must be at least 8 characters')
    .notOneOf([Yup.ref('currentPassword')], 'New password must be different'),
  confirmPassword: Yup.string()
    .required('Confirm password is required')
    .oneOf([Yup.ref('newPassword')], 'Passwords must match')
});

const CompanyProfile = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const [initialValues, setInitialValues] = useState({
    name: '',
    phone: '',
    email: '',
    image: null,
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
    showPasswordFields: false,
    formattedCreatedAt: '',
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showPasswordFields, setShowPasswordFields] = useState(false);

  const fetchCompanyProfile = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await getCompanyProfile();
      
      if (response?.success) {
        setInitialValues(prev => ({
          ...prev,
          name: response.company?.name || '',
          email: response.company?.email || '',
          phone: response.company?.phone || '',
          image: response.company?.image || null,
          formattedCreatedAt: response.company?.formattedCreatedAt || ''
        }));
      } else {
        setError(response?.message || "Failed to load company profile");
      }
    } catch (err) {
      setError(err?.message || "An unexpected error occurred");
      console.error("API Error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleProfileSubmit = async (values, { setSubmitting }) => {
    try {
      const formData = new FormData();
      formData.append('name', values.name);
      formData.append('phone', values.phone);
      if (values.image instanceof File) {
        formData.append('image', values.image);
      }

      const response = await updateCompanyProfile(formData);
      if (response.success) {
        setInitialValues(prev => ({
          ...prev,
          name: values.name,
          phone: values.phone,
          image: response.company.image || values.image
        }));
        saveObjectToLocalStorage(response.company);
        dispatch(saveCompany(response.company));
      }
    } catch (error) {
      console.error('Company profile submission error:', error);
    } finally {
      setSubmitting(false);
    }
  };

  const handlePasswordSubmit = async (values, { setSubmitting, resetForm }) => {
    try {
      const response = await updateCompanyPassword({
        currentPassword: values.currentPassword, 
        newPassword: values.newPassword
      });
      
      if (response.success) {
        resetForm();
        setShowPasswordFields(false);
      }
    } catch (error) {
      console.error('Password submission error:', error);
    } finally {
      setSubmitting(false);
    }
  };

  const handleImageChange = (event, setFieldValue) => {
    const file = event.currentTarget.files[0];
    if (file) {
      setFieldValue("image", file);
    }
  };

  useEffect(() => {
    fetchCompanyProfile();
  }, [dispatch, id]);

  if (loading && Object.keys(initialValues).length === 0) {
    return (
      <div className="p-8 bg-teal-50 min-h-screen">
        <div className="bg-white rounded-lg shadow-md overflow-hidden animate-pulse">
          <div className="h-60 w-full bg-gray-200"></div>
          <div className="p-6">
            <div className="flex items-center gap-4">
              <div className="h-32 w-32 rounded-full bg-gray-200"></div>
              <div className="flex-1 space-y-3">
                <div className="h-6 bg-gray-200 rounded w-3/4"></div>
                <div className="h-4 bg-gray-200 rounded w-1/2"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8 bg-teal-50 min-h-screen">
      <div className="bg-white rounded-xl shadow-lg overflow-hidden">
        <div 
          className="relative h-48 md:h-60 w-full bg-cover bg-center"
          style={{ backgroundImage: `url(${Image})` }}
        >
        </div>
        
        <Formik
          initialValues={{...initialValues}}
          validationSchema={profileDetailsSchema}
          enableReinitialize={true}
          onSubmit={handleProfileSubmit}
        >
          {({ isSubmitting, setFieldValue, values }) => (
            <Form>
              <div className="relative px-4 md:px-6 -mt-28 mb-6 flex justify-center items-center gap-4">
                <div className="relative">
                  <input 
                    type="file" 
                    accept="image/*" 
                    onChange={(e) => handleImageChange(e, setFieldValue)} 
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" 
                  />
                  {values.image ? (
                    <img 
                      src={values.image instanceof File ? URL.createObjectURL(values.image) : values.image}
                      className="h-24 w-24 md:h-32 md:w-32 rounded-full border-4 border-white object-cover shadow-lg bg-teal-500/50" 
                      alt="Company logo"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = "https://cdn-icons-png.flaticon.com/512/3177/3177440.png";
                      }}
                    />
                  ) : (   
                    <div className="h-24 w-24 md:h-32 md:w-32 rounded-full border-4 border-white shadow-lg bg-teal-500 text-white flex items-center justify-center text-4xl md:text-5xl font-bold">
                      {values.name?.charAt(0)?.toUpperCase() || "C"}
                    </div>
                  )}
                </div>
                
                <div className="flex-1 text-white">
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                    <div className="flex items-center gap-3">
                      <h1 className="text-xl md:text-2xl lg:text-3xl font-bold drop-shadow-md">
                        {values.name || "Company Name"}
                      </h1>
                    </div>
                    <div className="text-sm md:text-base text-white/90 drop-shadow-md">
                      Joined: {values.formattedCreatedAt || "N/A"}
                    </div>
                  </div>
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2 text-sm">
                    <div className="flex items-center gap-2">
                      <HiOutlinePhone size={16} />
                      <span>{values.phone || "No phone number"}</span>
                    </div>
                    <a 
                      href={`mailto:${values.email}`} 
                      className="hover:underline"
                    >
                      {values.email || "No email"}
                    </a>
                  </div>
                </div>
              </div>

              <div className="px-4 md:px-6 mb-6">
                <div className="flex items-center gap-2 bg-gray-100 px-4 py-2 rounded-t-lg">
                  <BsBuildings className="text-teal-600" />
                  <h2 className="font-semibold text-gray-700">Company Details</h2>
                </div>
                <div className="px-4 py-4 bg-white rounded-b-lg border border-gray-100">
                  <div className="mb-4">
                    <label className="block mb-2 text-gray-700">
                      Company Name<span className="text-red-700"> *</span>
                    </label>
                    <Field
                      name="name"
                      type="text"
                      placeholder="Enter company name"
                      className="w-full p-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                    <ErrorMessage
                      name="name"
                      component="div"
                      className="text-red-500 text-sm mt-1"
                    />
                  </div>

                  <div className="mb-4">
                    <label className="block mb-2 text-gray-700">
                      Phone<span className="text-red-700"> *</span>
                    </label>
                    <Field
                      name="phone"
                      type="tel"
                      placeholder="Enter company phone number"
                      className="w-full p-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                    <ErrorMessage
                      name="phone"
                      component="div"
                      className="text-red-500 text-sm mt-1"
                    />
                  </div>
                </div>

                <div className="px-4 py-3 bg-gray-50 border-t border-gray-200 flex justify-end">
                  <Button
                    type="submit"
                    text="Save Company Details"
                    disabled={isSubmitting}
                    customClasses="w-full md:w-auto"
                  />
                </div>
              </div>
            </Form>
          )}
        </Formik>

        <div className="px-4 md:px-6 mb-6">
          <div className="flex items-center gap-2 bg-gray-100 px-4 py-2 rounded-t-lg">
            <AiOutlineSafety className="text-teal-600" />
            <h2 className="font-semibold text-gray-700">Email</h2>
          </div>
          <div className="px-4 py-4 bg-white rounded-b-lg border border-gray-100">
            <div className="mb-4">
              <label className="block mb-2 text-gray-700">
                Company Email<span className="text-red-700"> *</span>
              </label>
              <input
                disabled
                value={initialValues.email || ''}
                type="email"
                placeholder="Enter company email"
                className="w-full p-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>
          </div>
        </div>

        <Formik
          initialValues={{
            currentPassword: '',
            newPassword: '',
            confirmPassword: ''
          }}
          validationSchema={passwordSchema}
          onSubmit={handlePasswordSubmit}
        >
          {({ isSubmitting, values, resetForm }) => (
            <Form>
              <div className="px-4 md:px-6 mb-6">
                <div className="flex items-center gap-2 bg-gray-100 px-4 py-2 rounded-t-lg">
                  <AiOutlineSafety className="text-teal-600" />
                  <h2 className="font-semibold text-gray-700">Password</h2>
                </div>
                <div className="px-4 py-4 bg-white rounded-b-lg border border-gray-100">
                  {!showPasswordFields ? (
                    <button
                      type="button"
                      onClick={() => setShowPasswordFields(true)}
                      className="text-teal-600 hover:text-teal-800 font-medium"
                    >
                      Change Password
                    </button>
                  ) : (
                    <>
                      <div className="mb-4">
                        <label className="block mb-2 text-gray-700">
                          Current Password<span className="text-red-700"> *</span>
                        </label>
                        <Field
                          name="currentPassword"
                          type="password"
                          placeholder="Enter current password"
                          className="w-full p-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-teal-500"
                        />
                        <ErrorMessage
                          name="currentPassword"
                          component="div"
                          className="text-red-500 text-sm mt-1"
                        />
                      </div>

                      <div className="mb-4">
                        <label className="block mb-2 text-gray-700">
                          New Password<span className="text-red-700"> *</span>
                        </label>
                        <Field
                          name="newPassword"
                          type="password"
                          placeholder="Enter new password"
                          className="w-full p-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-teal-500"
                        />
                        <ErrorMessage
                          name="newPassword"
                          component="div"
                          className="text-red-500 text-sm mt-1"
                        />
                      </div>

                      <div className="mb-4">
                        <label className="block mb-2 text-gray-700">
                          Confirm Password<span className="text-red-700"> *</span>
                        </label>
                        <Field
                          name="confirmPassword"
                          type="password"
                          placeholder="Confirm new password"
                          className="w-full p-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-teal-500"
                        />
                        <ErrorMessage
                          name="confirmPassword"
                          component="div"
                          className="text-red-500 text-sm mt-1"
                        />
                      </div>
                    </>
                  )}
                </div>
                {showPasswordFields && (
                  <div className="px-4 py-3 bg-gray-50 border-t border-gray-200 flex justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setShowPasswordFields(false);
                        resetForm();
                      }}
                      className="px-4 py-2 text-gray-700 border border-gray-300 rounded hover:bg-gray-100"
                    >
                      Cancel
                    </button>
                    <Button
                      type="submit"
                      text="Change Password"
                      disabled={isSubmitting}
                      customClasses="w-full md:w-auto"
                    />
                  </div>
                )}
              </div>
            </Form>
          )}
        </Formik>
      </div>
    </div>
  );
};

export default CompanyProfile;