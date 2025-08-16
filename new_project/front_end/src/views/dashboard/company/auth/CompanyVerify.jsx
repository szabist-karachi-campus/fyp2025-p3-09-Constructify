import { useNavigate } from 'react-router-dom';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import Swal from 'sweetalert2';
import { getFromLocalStorage } from '../../../../helpers/localStorageFile';
import Button from '../../../../components/general/Button';
import { useState } from 'react';
import { companyVerify, resendVerification } from '../../../../api/companyAPIs';

const CompanyVerify = () => {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const navigate = useNavigate();
    const email = getFromLocalStorage('verificationEmail'); 

    const validationSchema = Yup.object({
        code: Yup.string()
        .required('Verification code is required')
        .matches(/^[0-9]{6}$/, 'Verification code must be exactly 6 digits')
    });

    const initialValues = {
        code: '',
    };

    const handleSubmit = (values) => {
        setIsSubmitting(true);
        if (!email) {
        Swal.fire({
            icon: 'error',
            title: 'Error',
            text: 'Email not found. Please try signing up again.',
            confirmButtonText: "Okay",
        });
        navigate('/auth/companyr/signup');
        return;
        }

        companyVerify({ email, code: values.code })
        .then((response) => {
            if (response.success) {
            Swal.fire({
                icon: 'success',
                title: 'Verification Successful',
                text: 'Your account has been verified successfully!',
                confirmButtonText: "Proceed to Login",
            }).then(() => {
                navigate('/auth/company/signin');
            });
            } else {
            Swal.fire({
                icon: 'error',
                title: 'Verification Failed',
                text: response.message || 'Invalid verification code. Please try again.',
                confirmButtonText: "Okay",
            });
            }
        })
        .catch((err) => {
            console.error('Verification failed:', err);
            Swal.fire({
            icon: 'error',
            title: 'Verification Failed',
            text: 'There was an error during verification. Please try again.',
            confirmButtonText: "Okay",
            });
        })
        .finally(() => setIsSubmitting(false));
    };

  const handleResendCode = () => {

    resendVerification({email}).then(response => {
        if(response.success) {
          Swal.fire({
            icon: 'success',
            title: 'Code Resent',
            text: 'A new verification code has been sent to your email.',
            confirmButtonText: "Okay",
          });
        } else {
            Swal.fire({
            icon: 'error',
            title: 'Code Not Resent',
            text: 'Error in sending email.',
            confirmButtonText: "Okay",
          });
        }
    })

  };

  return (
    <div className="bg-white p-8 rounded-lg shadow-lg mx-auto w-1/3">
      <div className="mb-6 text-center">
        <h2 className="text-2xl font-bold text-teal-700 mb-0">Verify Your Account</h2>
        <small className="text-xs text-gray-400 mb-0">
          {email ? `Enter the 6-digit code sent to ${email}` : 'Please check your email for the verification code'}
        </small>
      </div>

      <Formik
        initialValues={initialValues}
        validationSchema={validationSchema}
        onSubmit={handleSubmit}
      >
          <Form>
            <div className="mb-4">
              <label className="block mb-2 text-gray-700">Verification Code<span className="text-red-700"> *</span></label>
              <Field
                type="text"
                name="code"
                placeholder="Enter 6-digit code"
                maxLength="6"
                className="w-full p-2 border border-gray-300 rounded focus:outline-none"
              />
              <ErrorMessage
                name="code"
                component="div"
                className="text-red-500 text-sm mt-1"
              />
            </div>

            <Button 
              type="submit" 
              disabled={isSubmitting} 
              customClasses="w-full justify-center" 
              text={isSubmitting ? 'Verifying...' : 'Verify Account'} 
            />
          </Form>
      </Formik>

      <div className="text-center mt-4">
        <p className="text-gray-600 text-sm">
          Didn't receive a code?&nbsp;
          <button 
            onClick={handleResendCode} 
            className="text-teal-600 hover:underline cursor-pointer"
          >
            Resend Code
          </button>
        </p>
      </div>
    </div>
  );
};

export default CompanyVerify;