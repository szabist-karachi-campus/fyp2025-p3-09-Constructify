import React, { useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { 
  AiOutlineUser,
  AiOutlineMail,
  AiOutlinePhone,
  AiOutlineFileText,
  AiOutlineArrowLeft
} from 'react-icons/ai';
import { FiUpload } from 'react-icons/fi';
import * as yup from 'yup';
import Swal from 'sweetalert2';
import { submitJobApplication } from '../../../api/jobAPIs';
import WebHeader from '../../../components/web/WebHeader';
import WebFooter from '../../../components/web/WebFooter';
const JobForm = () => {
  const {id} = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const job = location.state?.job || {};

  const validationSchema = yup.object().shape({
    coverLetter: yup.string()
      .required('Cover letter is required')
      .min(100, 'Cover letter should be at least 100 characters')
      .max(2000, 'Cover letter should not exceed 2000 characters'),
    cvFile: yup.mixed()
      .required('A resume file is required')
      .test(
        'fileFormat',
        'Unsupported file format',
        value => value && ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'].includes(value.type)
      )
      .test(
        'fileSize',
        'File too large (max 5MB)',
        value => value && value.size <= 5 * 1024 * 1024
      )
  });

  const [formData, setFormData] = useState({
    coverLetter: '',
    cvFile: null
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    if (errors[name]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData(prev => ({
        ...prev,
        cvFile: file
      }));
      
      if (errors.cvFile) {
        setErrors(prev => {
          const newErrors = { ...prev };
          delete newErrors.cvFile;
          return newErrors;
        });
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      await validationSchema.validate(formData, { abortEarly: false });
      
      const formPayload = new FormData();
      formPayload.append('cv', formData.cvFile);
      formPayload.append('userId', localStorage.getItem('userId'));
      formPayload.append('jobId', job.id);
      formPayload.append('coverLetter', formData.coverLetter);
      
      const response = await submitJobApplication(id, formPayload);
      
      if (response.success) {
        Swal.fire({
          title: 'Application Submitted!',
          html: `
            <div class="text-left">
              <p class="mb-2">Thank you for applying to <strong>${job.title || "the position"}</strong> at <strong>${job.company || "the company"}</strong>.</p>
              <p>We've sent a confirmation to your email and will contact you soon.</p>
            </div>
          `,
          icon: 'success',
          confirmButtonText: 'Return to Job Portal',
          confirmButtonColor: '#0d9488',
          customClass: {
            popup: 'rounded-xl',
            confirmButton: 'px-4 py-2 rounded-lg'
          }
        }).then(() => {
          navigate('/job-portal');
        });
      } else {
        throw new Error(response.message || 'Failed to submit application');
      }
    } catch (error) {
      if (error.name === 'ValidationError') {
        const validationErrors = {};
        error.inner.forEach(err => {
          validationErrors[err.path] = err.message;
        });
        setErrors(validationErrors);
      } else {
        Swal.fire({
          title: 'Submission Failed',
          text: error.message || 'There was an error submitting your application. Please try again.',
          icon: 'error',
          confirmButtonText: 'OK',
          confirmButtonColor: '#0d9488',
          customClass: {
            popup: 'rounded-xl',
            confirmButton: 'px-4 py-2 rounded-lg'
          }
        });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <WebHeader />
      <div className="container mx-auto px-4 py-8">
        <div className="mb-6">
          <button 
            onClick={() => navigate(-1)}
            className="flex items-center text-teal-600 hover:text-teal-800 transition-colors"
          >
            <AiOutlineArrowLeft className="mr-1" /> Back to Job
          </button>
        </div>

        <div className="max-w-4xl mx-auto">
          <div className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-200">
            <div className="bg-gradient-to-r from-teal-700 to-teal-600 text-white p-6">
              <h1 className="text-2xl font-bold">Apply for {job.title || "Position"}</h1>
              <p className="text-teal-100">{job.company || "Company Name"}</p>
              {job.location && (
                <p className="text-teal-100 mt-1 flex items-center">
                  <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  {job.location}
                </p>
              )}
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 sm:p-8">
              <div className="mb-8">
                <h2 className="text-xl font-semibold text-gray-800 mb-6 border-b border-gray-200 pb-2">Application Materials</h2>
                
                <div className="mb-6">
                  <label className="block text-gray-700 font-medium mb-2 flex items-center">
                    <AiOutlineFileText className="mr-2" /> Cover Letter <span className="text-red-500 ml-1">*</span>
                  </label>
                  <textarea
                    name="coverLetter"
                    value={formData.coverLetter}
                    onChange={handleChange}
                    rows="6"
                    className={`w-full px-4 py-3 border ${errors.coverLetter ? 'border-red-500' : 'border-gray-300'} rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors`}
                    placeholder="Tell us why you're the perfect candidate for this position..."
                  ></textarea>
                  {errors.coverLetter && (
                    <p className="mt-1 text-sm text-red-600">{errors.coverLetter}</p>
                  )}
                </div>
                
                <div>
                  <label className="block text-gray-700 font-medium mb-2">
                    Upload Resume/CV <span className="text-red-500">*</span>
                  </label>
                  <div className={`border-2 border-dashed rounded-xl p-6 text-center transition-all duration-300 ${errors.cvFile ? 'border-red-400 bg-red-50' : 'border-gray-300 hover:border-teal-400 hover:bg-teal-50'}`}>
                    <input
                      type="file"
                      id="resume-upload"
                      accept=".pdf,.doc,.docx"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                    <label htmlFor="resume-upload" className="cursor-pointer">
                      <div className="mx-auto w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                        <FiUpload className="w-6 h-6 text-gray-500" />
                      </div>
                      <button
                        type="button"
                        className={`px-4 py-2 rounded-lg font-medium ${errors.cvFile ? 'bg-red-100 text-red-700' : 'bg-teal-100 text-teal-700 hover:bg-teal-200'} transition-colors`}
                      >
                        {formData.cvFile ? formData.cvFile.name : 'Upload Resume'}
                      </button>
                      <p className="text-sm text-gray-500 mt-2">PDF or Word document (max 5MB)</p>
                      {errors.cvFile && (
                        <p className="text-red-500 text-sm mt-2">{errors.cvFile}</p>
                      )}
                    </label>
                  </div>
                </div>
              </div>
              
              <div className="flex flex-col sm:flex-row justify-end gap-4 pt-6 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => navigate(-1)}
                  className="px-6 py-3 border border-gray-300 rounded-lg font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className={`px-6 py-3 rounded-lg font-medium text-white transition-colors flex items-center justify-center ${isSubmitting ? 'bg-teal-600' : 'bg-teal-800 hover:bg-teal-700'}`}
                >
                  {isSubmitting ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Submitting...
                    </>
                  ) : (
                    'Submit Application'
                  )}
                </button>
              </div>
            </form>
          </div>
          
          <div className="mt-6 bg-white rounded-xl shadow-md overflow-hidden border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Application Tips</h3>
            <ul className="space-y-3 text-gray-600">
              <li className="flex items-start">
                <svg className="w-5 h-5 text-teal-500 mr-2 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>Tailor your cover letter to this specific position</span>
              </li>
              <li className="flex items-start">
                <svg className="w-5 h-5 text-teal-500 mr-2 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>Highlight relevant skills and experiences</span>
              </li>
              <li className="flex items-start">
                <svg className="w-5 h-5 text-teal-500 mr-2 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>Keep your resume updated and professional</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
      <WebFooter />
    </div>
  );
};

export default JobForm;