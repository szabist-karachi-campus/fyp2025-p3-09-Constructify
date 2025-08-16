import { Link, useNavigate } from 'react-router-dom';
import * as Yup from 'yup';
import { userSignIn } from '../../../../api/userAPIs';
import { useDispatch } from 'react-redux';
import Swal from 'sweetalert2';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import { useState } from 'react';
import Button from '../../../../components/general/Button';
import { SignInValidations } from '../../../../utils/validations/signIn';
import { SignInInitialValues } from '../../../../utils/initials/signIn';

const UserSignIn = () => {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const dispatch = useDispatch();
    const navigate = useNavigate();
    
    const initialValues = SignInInitialValues();

    const validationSchema = SignInValidations();
    
      const handleSubmit = (values) => {
        setIsSubmitting(true);
        userSignIn(dispatch, values).then(response => {
            if(response.requiresVerification) {
                Swal.fire({
                    icon:'warning',
                    title: 'Your Account Is Not Approved',
                    text: `Please check  your email ${response.email}, for verification.`,
                    confirmButtonText: "Okay, Proceed",
                }).then(() => {
                    navigate('/auth/user/verify');
                });
            } else if(response.success){
                Swal.fire({
                  icon:'success',
                  title: 'Signin Successful',
                  text: `${response.user.name}, you have successfully logged in.`,
                  confirmButtonText: "Okay, Proceed",
                }).then(() => {
                    window.location = '/dashboard/user' 
                });
          } else {
            Swal.fire({
              icon: 'error',
              title: 'Signin Failed',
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
        <div className='w-1/3 bg-white mx-auto shadow-2xl rounded-lg flex flex-col p-8'>
            <div className='text-center mb-4'>
                <h2 className='font-bold text-2xl text-teal-800 mb-0'>SignIn</h2>
                <small className="text-xs text-gray-400 mb-0">Please log in to your account.</small>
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
                        <Link to="/auth/user/forget-password" className="text-teal-600 text-sm">
                            Forget Password?
                        </Link>
                    </div>
        
                    <Button type="submit" disabled={isSubmitting} customClasses="w-full justify-center" text={isSubmitting ? 'Submitting...' : 'Submit'} />
                </Form>
            </Formik>
    
            <div className="text-center mt-4">
                <p className="text-gray-600 text-sm">
                    Don’t have an account?&nbsp;
                    <Link to="/auth/user/signup" className="text-teal-600 hover:underline">
                    Sign Up
                    </Link>
                </p>
            </div>
            <div className="text-center">
                <Link to="/auth/company/signin" className="text-teal-600 hover:underline text-sm">
                    Sign In as Company
                </Link>
            </div>
        </div>
    )
}

export default UserSignIn