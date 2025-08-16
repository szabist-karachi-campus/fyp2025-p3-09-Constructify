import * as Yup from 'yup';

export const SignUpValidations = () =>{
    return Yup.object({
        name: Yup.string().required('Name is required'),
        email: Yup.string()
          .email('Invalid email address')
          .required('Email is required'),
        phone: Yup.string()
          .matches(/^\+?[0-9()\s-]+$/, 'Phone number must be valid and can include +, (), and -')
          .min(10, 'Phone number must be at least 10 characters')
          .required('Phone number is required'),    
        password: Yup.string()
          .min(6, 'Password must be at least 6 characters')
          .required('Password is required'),
        confirmPassword: Yup.string()
          .oneOf([Yup.ref('password'), null], 'Passwords must match')
          .required('Confirm Password is required'),
    });
}