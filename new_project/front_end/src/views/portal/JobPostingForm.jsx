import React, { useState } from 'react';
import { Formik, Field, Form, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import { FaBriefcase, FaBuilding, FaEnvelope, FaDollarSign, FaAlignLeft } from 'react-icons/fa';
import APIService from '../../services/APIService';


const JobPostingForm = () => {
  const [showPopup, setShowPopup] = useState(false);

  const validationSchema = Yup.object({
    title: Yup.string().required('Job title is required'),
    company: Yup.string().required('Company name is required'),
    email: Yup.string().email('Invalid email format').required('Email is required'),
    salary: Yup.string().required('Salary is required'),
    experience: Yup.string().required('Experience level is required'),
    description: Yup.string().required('Job description is required'),
  });

  const handleSubmit = async (values, { setSubmitting, resetForm }) => {
      APIService.post('create-job', values).then(response => {
        resetForm(); 
        // toast(response.message, {
        //     position: "top-right",
        //     autoClose: 5000,
        //     hideProgressBar: true,
        //     closeOnClick: false,
        //     pauseOnHover: true,
        //     draggable: true,
        //     theme: "light",
        //     transition: Bounce,
        //   });
        
        console.log(response)
      })
    setSubmitting(false);
    try {
      const response = await APIService.post('api/create-job', values);
      resetForm();
      console.log('Job posted successfully!', response);
      setShowPopup(true); // ✅ Show popup on success

      // ✅ Auto-hide popup after 3 seconds
      setTimeout(() => {
        setShowPopup(false);
      }, 3000);
    } catch (error) {
      console.error('Error posting job:', error);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-gradient-to-br from-teal-100 via-blue-100 to-pink-100">
      {/* Sidebar */}
      <div className="md:w-1/3 bg-teal-800 text-white flex flex-col justify-center items-center p-10 shadow-lg">
        <h1 className="text-5xl font-extrabold mb-4">Constructify</h1>
        <p className="text-lg text-teal-100 text-center">
          Build the future with the right people.
        </p>
      </div>

      {/* Form Section */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="bg-white p-10 rounded-2xl shadow-2xl w-full max-w-2xl relative">

          {/* ✅ Success Popup */}
          {showPopup && (
            <div className="absolute top-4 left-1/2 transform -translate-x-1/2 bg-green-100 border border-green-400 text-green-800 px-6 py-3 rounded-xl shadow-md z-50 transition-all duration-300 ease-in-out">
              ✅ Job posted successfully!
            </div>
          )}

          <h2 className="text-4xl font-extrabold text-teal-900 text-center mb-2">Post a Job</h2>
          <p className="text-md text-teal-800 text-center mb-6">Fill in the details to post your job listing</p>

          <Formik
            initialValues={{
              title: '',
              company: '',
              email: '',
              salary: '',
              experience: '',
              description: '',
            }}
            validationSchema={validationSchema}
            onSubmit={handleSubmit}
          >
            {({ isSubmitting }) => (
              <Form className="flex flex-col gap-5">
                {/* Job Title */}
                <div className="relative">
                  <label className="block text-lg font-semibold text-teal-900">
                    Job Title <span className="text-red-500">*</span>
                  </label>
                  <div className="flex items-center">
                    <Field type="text" name="title" placeholder="Enter Job Title" className="w-full pl-10 p-3 border rounded-lg focus:ring-2 focus:ring-teal-500 shadow-sm" />
                    <FaBriefcase className="absolute left-3 text-teal-800" />
                  </div>
                  <ErrorMessage name="title" component="div" className="text-red-500 text-sm" />
                </div>

                {/* Company Name */}
                <div className="relative">
                  <label className="block text-lg font-semibold text-teal-900">
                    Company Name <span className="text-red-500">*</span>
                  </label>
                  <div className="flex items-center">
                    <Field type="text" name="company" placeholder="Enter Company Name" className="w-full pl-10 p-3 border rounded-lg focus:ring-2 focus:ring-teal-500 shadow-sm" />
                    <FaBuilding className="absolute left-3 text-teal-800" />
                  </div>
                  <ErrorMessage name="company" component="div" className="text-red-500 text-sm" />
                </div>

                {/* Email */}
                <div className="relative">
                  <label className="block text-lg font-semibold text-teal-900">
                    Contact Email <span className="text-red-500">*</span>
                  </label>
                  <div className="flex items-center">
                    <Field type="email" name="email" placeholder="Enter Email" className="w-full pl-10 p-3 border rounded-lg focus:ring-2 focus:ring-teal-500 shadow-sm" />
                    <FaEnvelope className="absolute left-3 text-teal-800" />
                  </div>
                  <ErrorMessage name="email" component="div" className="text-red-500 text-sm" />
                </div>

                {/* Salary */}
                <div className="relative">
                  <label className="block text-lg font-semibold text-teal-900">
                    Salary <span className="text-red-500">*</span>
                  </label>
                  <div className="flex items-center">
                    <Field type="text" name="salary" placeholder="Enter Salary" className="w-full pl-10 p-3 border rounded-lg focus:ring-2 focus:ring-teal-500 shadow-sm" />
                    <FaDollarSign className="absolute left-3 text-teal-800" />
                  </div>
                  <ErrorMessage name="salary" component="div" className="text-red-500 text-sm" />
                </div>

                {/* Experience Level */}
                <div className="relative">
                  <label className="block text-lg font-semibold text-teal-900">
                    Experience Level <span className="text-red-500">*</span>
                  </label>
                  <div className="flex items-center">
                    <Field as="select" name="experience" className="w-full pl-10 p-3 border rounded-lg focus:ring-2 focus:ring-teal-500 shadow-sm">
                      <option value="">Select Experience Level</option>
                      <option value="Beginner">Beginner (0-1 years)</option>
                      <option value="Intermediate">Intermediate (2-5 years)</option>
                      <option value="Expert">Expert (5+ years)</option>
                    </Field>
                    <FaBriefcase className="absolute left-3 text-teal-800" />
                  </div>
                  <ErrorMessage name="experience" component="div" className="text-red-500 text-sm" />
                </div>

                {/* Description */}
                <div className="relative">
                  <label className="block text-lg font-semibold text-teal-900">
                    Job Description <span className="text-red-500">*</span>
                  </label>
                  <div className="flex items-start">
                    <FaAlignLeft className="absolute left-3 bottom-20 text-teal-800" />
                    <Field as="textarea" name="description" placeholder="Enter Job Description" rows="4" className="w-full pl-10 p-3 border rounded-lg focus:ring-2 focus:ring-teal-500 shadow-sm mt-2" />
                  </div>
                  <ErrorMessage name="description" component="div" className="text-red-500 text-sm" />
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  className="bg-teal-900 text-white w-full py-4 rounded-lg text-lg font-semibold hover:bg-teal-700 transition duration-300 shadow-lg"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? 'Posting Job...' : 'Post Job'}
                </button>
              </Form>
            )}
          </Formik>
        </div>
      </div>
    </div>
  );
};

export default JobPostingForm;





