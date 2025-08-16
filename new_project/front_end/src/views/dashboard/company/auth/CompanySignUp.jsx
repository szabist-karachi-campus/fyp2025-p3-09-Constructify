import { Link, useNavigate } from 'react-router-dom';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import { useDispatch } from 'react-redux';
import Swal from 'sweetalert2';
import { companySignUp } from '../../../../api/companyAPIs';
import Button from '../../../../components/general/Button';
import { SignUpValidations } from '../../../../utils/validations/signUp';
import { SignUpInitialValues } from '../../../../utils/initials/signUp';
import { useState } from 'react';

const CompanySignUp = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const validationSchema = SignUpValidations();
  const initialValues = SignUpInitialValues(); 
  
  const handleSubmit = (values, { setErrors }) => {
    setIsSubmitting(true);
    const { confirmPassword, ...companyDetails } = values;
    
    companySignUp(dispatch, companyDetails)
      .then((response) => {
        if(response.success){
          Swal.fire({
            icon: 'success',
            title: 'Signup Successful',
            text: `${response.company.name}, your account has been created successfully.`,
            confirmButtonText: "Okay, Proceed",
          }).then(() => {
            navigate('/auth/company/verify');
          });
        }else{
           if (response.response?.status === 400 && response.response.data?.errors) {
            setErrors(response.response.data.errors);
          }
          Swal.fire({
            icon: 'error',
            title: 'Signup Failed',
            text: response.response.data.message,
            confirmButtonText: "Okay",
          });
        }
      })
      .catch((err) => {
        console.error('Signup failed:', err);
        Swal.fire({
          icon: 'error',
          title: 'Signup Failed',
          text: 'There was an error during the signup process. Please try again.',
          confirmButtonText: "Okay",
        });
      })
      .finally(() => setIsSubmitting(false));
  };

  return (
    <div className="bg-white p-8 rounded-lg shadow-lg mx-auto w-1/3">
      <div className="mb-6 text-center">
        <h2 className="text-2xl font-bold text-teal-700 mb-0">Sign Up</h2>
        <small className="text-xs text-gray-400 mb-0">Sign up to get started!</small>
      </div>

      <Formik
        initialValues={initialValues}
        validationSchema={validationSchema}
        onSubmit={handleSubmit}
      >
        <Form>
          <div className="mb-4">
            <label className="block mb-2 text-gray-700">Name<span className="text-red-700"> *</span></label>
            <Field
              type="text"
              name="name"
              placeholder="Enter your name"
              className="w-full p-2 border border-gray-300 rounded focus:outline-none"
            />
            <ErrorMessage
              name="name"
              component="div"
              className="text-red-500 text-sm mt-1"
            />
          </div>

          <div className="mb-4">
            <label className="block mb-2 text-gray-700">Email Address<span className="text-red-700"> *</span></label>
            <Field
              type="email"
              name="email"
              placeholder="Enter your email"
              className="w-full p-2 border border-gray-300 rounded focus:outline-none"
            />
            <ErrorMessage
              name="email"
              component="div"
              className="text-red-500 text-sm mt-1"
            />
          </div>

          <div className="mb-4">
            <label className="block mb-2 text-gray-700">Phone Number<span className="text-red-700"> *</span></label>
            <Field
              type="text"
              name="phone"
              placeholder="Enter your phone number"
              className="w-full p-2 border border-gray-300 rounded focus:outline-none"
            />
            <ErrorMessage
              name="phone"
              component="div"
              className="text-red-500 text-sm mt-1"
            />
          </div>

          <div className="mb-4">
            <label className="block mb-2 text-gray-700">Password<span className="text-red-700"> *</span></label>
            <Field
              type="password"
              name="password"
              placeholder="Enter your password"
              className="w-full p-2 border border-gray-300 rounded focus:outline-none"
            />
            <ErrorMessage
              name="password"
              component="div"
              className="text-red-500 text-sm mt-1"
            />
          </div>

          <div className="mb-4">
            <label className="block mb-2 text-gray-700">Confirm Password<span className="text-red-700"> *</span></label>
            <Field
              type="password"
              name="confirmPassword"
              placeholder="Re-enter your password"
              className="w-full p-2 border border-gray-300 rounded focus:outline-none"
            />
            <ErrorMessage
              name="confirmPassword"
              component="div"
              className="text-red-500 text-sm mt-1"
            />
          </div>

          <Button type="submit" disabled={isSubmitting} customClasses="w-full justify-center" text={isSubmitting ? 'Signing Up...' : 'Signup'} />
        </Form>
      </Formik>

      <div className="text-center mt-4">
        <p className="text-gray-600 text-sm">
          Already have an account?&nbsp;
          <Link to="/auth/company/signin" className="text-teal-600 hover:underline">
            Sign In
          </Link>
        </p>
      </div>
      <div className="text-center">
        <Link to="/auth/company/signup" className="text-teal-600 hover:underline text-sm">
          Sign Up as Company
        </Link>
      </div>
    </div>
  );
};

export default CompanySignUp;
