import { Link, useNavigate } from 'react-router-dom';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import { useDispatch } from 'react-redux';
import Swal from 'sweetalert2';
import Button from '../../../../components/general/Button';
import { SignInInitialValues } from '../../../../utils/initials/signIn';
import { SignInValidations } from '../../../../utils/validations/signIn';
import { companySignIn } from '../../../../api/companyAPIs';
import { useState } from 'react';

const CompanySignIn = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  
  const initialValues = SignInInitialValues();
  
  const validationSchema = SignInValidations()

  const handleSubmit = (values) => {
    setIsSubmitting(true);
    companySignIn(dispatch, values)
    .then(response => {
      if(response.requiresVerification) {
        Swal.fire({
            icon:'warning',
            title: 'Your Account Is Not Approved',
            text: `Please check  your email ${response.email}, for verification.`,
            confirmButtonText: "Okay, Proceed",
        }).then(() => {
          navigate('/auth/verify');
        });
      } else if(response.success){
        Swal.fire({
          icon:'success',
          title: 'Company Signin Successful',
          text: `${response.company.name}, you have successfully logged in.`,
          confirmButtonText: "Okay, Proceed",
        }).then(() => {
          window.location = '/dashboard/company' 
        });
      }else{
        console.log(response)
        Swal.fire({
          icon: 'error',
          title: 'Signin Failed',
          text: response.response.data.message,
          confirmButtonText: "Okay",
        });
      }
    })
    .catch((err) => {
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
    <div className="bg-white p-10 rounded-lg shadow-lg mx-auto w-1/3">
      <div className="mb-6 text-center">
        <h2 className="text-2xl font-bold text-teal-700 mb-0">SignIn</h2>
        <small className="text-xs text-gray-400 mb-0">Please log in to your company account.</small>
      </div>

      <Formik
        initialValues={initialValues}
        validationSchema={validationSchema}
        onSubmit={handleSubmit}
      >
        <Form>
          <div className="mb-4">
            <label className="block mb-2 text-gray-700">
              Email Address<span className="text-red-700"> *</span>
            </label>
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
            <label className="block mb-2 text-gray-700">
              Password<span className="text-red-700"> *</span>
            </label>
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

          <div className="text-right mb-4">
            <Link to="/auth/company/forget-password" className="text-teal-600 text-sm">
              Forget Password?
            </Link>
          </div>

          <Button type="submit" disabled={isSubmitting} customClasses="w-full justify-center" text={isSubmitting ? 'Submitting...' : 'Submit'} />
        </Form>
      </Formik>

      <div className="text-center mt-4">
        <p className="text-gray-600 text-sm">
          Don’t have an account?&nbsp;
          <Link to="/auth/company/signup" className="text-teal-600 hover:underline">
            Sign Up
          </Link>
        </p>
      </div>
      <div className="text-center">
          <Link to="/auth/user/signin" className="text-teal-600 hover:underline text-sm">
              Sign In as User
          </Link>
      </div>
    </div>
  );
};

export default CompanySignIn;
