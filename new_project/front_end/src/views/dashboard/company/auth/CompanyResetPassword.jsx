import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import Swal from "sweetalert2";
import { verifyToken, resetPassword } from "../../../../api/forgetPasswordAPIs";
import Button from "../../../../components/general/Button";

const CompanyResetPassword = () => {
    const { token } = useParams();
    const navigate = useNavigate();
    const [isValidToken, setIsValidToken] = useState(false);
    const [email, setEmail] = useState("");
    const [role, setRole] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [tokenError, setTokenError] = useState(null);

    useEffect(() => {
        const verifyTokenValidity = async () => {
            try {
                const response = await verifyToken({ token });
                if (response.success) {
                    setIsValidToken(true);
                    setEmail(response.email);
                    setRole(response.role);
                } else {
                    setTokenError(response.message || 'This reset link is invalid or has expired');
                }
            } catch (error) {
                console.error('Token verification error:', error);
                setTokenError('Failed to verify reset link. Please try again.');
            }
        };

        verifyTokenValidity();
    }, [token]);

    const validationSchema = Yup.object().shape({
        newPassword: Yup.string()
            .min(8, 'Password must be at least 8 characters')
            .required('Password is required'),
        confirmPassword: Yup.string()
            .oneOf([Yup.ref('newPassword'), null], 'Passwords must match')
            .required('Please confirm your password')
    });

    const handleSubmit = async (values) => {
        setIsSubmitting(true);
        try {
            const response = await resetPassword({
                token,
                email,
                role,
                newPassword: values.newPassword
            });

            if (response.success) {
                await Swal.fire({
                    icon: 'success',
                    title: 'Password Reset',
                    text: 'Your password has been reset successfully',
                    confirmButtonText: "Continue to Login"
                });
                navigate('/auth/company/signin');
            } else {
                throw new Error(response.message || 'Failed to reset password');
            }
        } catch (error) {
            Swal.fire({
                icon: 'error',
                title: 'Reset Failed',
                text: error.message || 'There was an error resetting your password',
                confirmButtonText: "Try Again"
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    if (tokenError) {
        return (
            <div className="max-w-md mx-auto mt-10 p-8 bg-white shadow-lg rounded-lg">
                <div className="text-center">
                    <h2 className="text-2xl font-bold text-red-600 mb-4">Invalid Reset Link</h2>
                    <p className="text-gray-600 mb-6">{tokenError}</p>
                    <Link
                        to="/auth/company/forget-password"
                        className="text-blue-600 hover:text-blue-800 font-medium"
                    >
                        Request a new reset link
                    </Link>
                </div>
            </div>
        );
    }

    if (!isValidToken) {
        return (
            <div className="max-w-md mx-auto mt-10 p-8 bg-white shadow-lg rounded-lg">
                <div className="text-center">
                    <h2 className="text-2xl font-bold text-gray-800 mb-2">Verifying Link</h2>
                    <p className="text-gray-600">Please wait while we verify your reset link...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-md mx-auto mt-10 p-8 bg-white shadow-lg rounded-lg">
            <div className="text-center mb-6">
                <h2 className="text-2xl font-bold text-gray-800">Reset Password</h2>
                <p className="text-gray-600 text-sm mt-1">for {email}</p>
            </div>

            <Formik
                initialValues={{ newPassword: '', confirmPassword: '' }}
                validationSchema={validationSchema}
                onSubmit={handleSubmit}
            >
                {({ errors, touched }) => (
                    <Form>
                        <div className="mb-4">
                            <label className="block text-gray-700 text-sm font-medium mb-1">
                                New Password
                            </label>
                            <Field
                                type="password"
                                name="newPassword"
                                className={`w-full px-3 py-2 border rounded-md ${
                                    errors.newPassword && touched.newPassword ? 'border-red-500' : 'border-gray-300'
                                }`}
                                placeholder="Enter new password"
                            />
                            <ErrorMessage
                                name="newPassword"
                                component="div"
                                className="text-red-500 text-xs mt-1"
                            />
                        </div>

                        <div className="mb-6">
                            <label className="block text-gray-700 text-sm font-medium mb-1">
                                Confirm Password
                            </label>
                            <Field
                                type="password"
                                name="confirmPassword"
                                className={`w-full px-3 py-2 border rounded-md ${
                                    errors.confirmPassword && touched.confirmPassword ? 'border-red-500' : 'border-gray-300'
                                }`}
                                placeholder="Confirm new password"
                            />
                            <ErrorMessage
                                name="confirmPassword"
                                component="div"
                                className="text-red-500 text-xs mt-1"
                            />
                        </div>

                        <Button
                            text={isSubmitting ? 'Resetting...' : 'Reset Password'}
                            type="submit"
                            disabled={isSubmitting}
                            customClasses="w-full justify-center"
                        />

                        <div className="text-center mt-4">
                            <p className="text-gray-600 text-sm">
                                Remember your password?{' '}
                                <Link to="/auth/company/signin" className="text-blue-600 hover:text-blue-800">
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

export default CompanyResetPassword;