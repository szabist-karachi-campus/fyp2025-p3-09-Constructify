import { Link, useNavigate } from 'react-router-dom';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import { useState } from 'react';
import Swal from 'sweetalert2';
import * as Yup from 'yup';
import Button from '../../../../components/general/Button';
import { requestPasswordReset } from '../../../../api/forgetPasswordAPIs';

const CompanyForgetPassword = () => {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const navigate = useNavigate();
    
    const initialValues = {
        email: '',
        role: 'company'
    };

    const validationSchema = Yup.object().shape({
        email: Yup.string()
            .email('Invalid email address')
            .required('Email is required')
    });
    
    const handleSubmit = async (values) => {
        setIsSubmitting(true);
        try {
            const response = await requestPasswordReset(values);
            
            if(response.success){
                await Swal.fire({
                    icon: 'success',
                    title: 'Reset Link Sent',
                    text: response.message || 'If an account exists with this email, a reset link has been sent',
                    confirmButtonText: "Okay",
                    timer: 3000 
                });
                navigate('/auth/company/signin');
            } else {
                throw new Error(response.message || 'Failed to send reset link');
            }
        } catch (err) {
            console.error('Request failed:', err);
            Swal.fire({
                icon: 'error',
                title: 'Request Failed',
                text: err.response?.data?.message || 
                     err.message || 
                     'There was an error processing your request. Please try again.',
                confirmButtonText: "Okay",
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className='w-1/3 bg-white mx-auto shadow-2xl rounded-lg flex flex-col p-8'>
            <div className='text-center mb-4'>
                <h2 className='font-bold text-2xl text-teal-800 mb-0'>Forget Password?</h2>
                <small className="text-xs text-gray-400 mb-0">
                    Enter your company email to receive a reset link
                </small>
            </div>

            <Formik
                initialValues={initialValues}
                validationSchema={validationSchema}
                onSubmit={handleSubmit}
            >
                {({ errors, touched }) => (
                    <Form>
                        <div className="mb-4">
                            <label className="block mb-2 text-gray-700">
                                Email Address<span className="text-red-700"> *</span>
                            </label>
                            <Field
                                type="email"
                                name="email"
                                placeholder="Enter your company email"
                                className={`w-full p-2 border rounded focus:outline-none ${
                                    errors.email && touched.email 
                                        ? 'border-red-500' 
                                        : 'border-gray-300'
                                }`}
                            />
                            <ErrorMessage
                                name="email"
                                component="div"
                                className="text-red-500 text-sm mt-1"
                            />
                        </div>

                        <Button 
                            type="submit" 
                            disabled={isSubmitting} 
                            customClasses="w-full justify-center"
                            text={isSubmitting ? "Sending..." : "Send Reset Link"} 
                        >
                        </Button>

                        <div className="text-center mt-4">
                            <p className="text-gray-600 text-sm">
                                Remember your password?&nbsp;
                                <Link 
                                    to="/auth/signin" 
                                    className="text-teal-600 hover:underline"
                                >
                                    Sign In
                                </Link>
                            </p>
                        </div>
                    </Form>
                )}
            </Formik>
        </div>
    );
};

export default CompanyForgetPassword;