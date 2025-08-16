import { body, header } from 'express-validator';
import Company from '../models/Company.js';

export const validateSignUp = [
  body('name')
    .isLength({ min: 2 })
    .withMessage('Name must be at least 2 characters long')
    .trim(),
  body('email')
    .isEmail()
    .withMessage('Invalid email format') 
   .normalizeEmail({ gmail_remove_dots: false })
   .custom(async (email) => {
      const company = await Company.findOne({ email });
      if (company) {
        throw new Error('Email already in use');
      }
    }),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long'),
  body('phone')
    .isMobilePhone()
    .withMessage('Invalid phone number format')
    .custom(async (phone) => {
      const company = await Company.findOne({ phone });
      if (company) {
        throw new Error('Phone number already in use');
      }
    }),
];

export const validateSignIn = [
  body('email')
    .isEmail()
    .withMessage('Invalid email format')
   .normalizeEmail({ gmail_remove_dots: false }),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long'),
];

export const validateSignOut = [
  header('Authorization')
    .exists()
    .withMessage('Authorization header is required')
    .bail()
    .isString()
    .withMessage('Authorization header must be a string')
    .custom((value) => {
      if (!value.startsWith('Bearer ')) {
        throw new Error('Authorization header must start with "Bearer "');
      }
      const token = value.slice(7);
      if (!token) {
        throw new Error('Token not provided');
      }
      return true;
    }),
];