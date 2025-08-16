import { body } from 'express-validator';

export const validateVerification = [
  body('email')
    .isEmail()
    .withMessage('A valid email is required')
    .normalizeEmail({ gmail_remove_dots: false }),

  body('code')
    .isLength({ min: 6, max: 6 })
    .withMessage('Verification code must be 6 digits')
    .isNumeric()
    .withMessage('Verification code must be numeric'),
];

export const resendVerification = [
  body('email')
    .isEmail()
    .withMessage('A valid email is required')
    .normalizeEmail({ gmail_remove_dots: false }),
];


export default {
  validateVerification,
  resendVerification
};
