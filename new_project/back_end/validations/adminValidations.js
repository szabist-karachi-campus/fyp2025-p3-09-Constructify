import { body, header } from 'express-validator';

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
