import express from 'express';
import { body } from 'express-validator';
import { authenticateUser, authorizeRoles } from '../middleware/authMiddleware.js';
import {
  getMyAddresses,
  createAddress,
  updateAddress,
  setDefaultAddress,
  deleteAddress,
} from '../controllers/addressController.js';

const router = express.Router();

router.use(authenticateUser, authorizeRoles('customer'));

const addressValidation = [
  body('fullName')
    .trim()
    .notEmpty()
    .withMessage('Full name is required.')
    .isLength({ min: 2, max: 80 })
    .withMessage('Full name must be between 2 and 80 characters.'),
  body('phone')
    .trim()
    .notEmpty()
    .withMessage('Phone number is required.')
    .matches(/^[0-9+\-\s()]{7,20}$/)
    .withMessage('Please provide a valid phone number.'),
  body('addressLine')
    .trim()
    .notEmpty()
    .withMessage('Address line is required.')
    .isLength({ min: 5, max: 250 })
    .withMessage('Address must be between 5 and 250 characters.'),
  body('city').trim().notEmpty().withMessage('City is required.'),
  body('state').trim().notEmpty().withMessage('State is required.'),
  body('postalCode')
    .trim()
    .notEmpty()
    .withMessage('Postal code is required.')
    .matches(/^[A-Za-z0-9\-\s]{4,12}$/)
    .withMessage('Please provide a valid postal code.'),
  body('addressType')
    .optional()
    .isIn(['Home', 'Work', 'Other'])
    .withMessage('Address type must be Home, Work, or Other.'),
];

router.get('/', getMyAddresses);
router.post('/', addressValidation, createAddress);
router.patch(
  '/:id',
  [
    body('fullName')
      .optional()
      .trim()
      .isLength({ min: 2, max: 80 })
      .withMessage('Full name must be between 2 and 80 characters.'),
    body('phone')
      .optional()
      .trim()
      .matches(/^[0-9+\-\s()]{7,20}$/)
      .withMessage('Please provide a valid phone number.'),
    body('addressLine')
      .optional()
      .trim()
      .isLength({ min: 5, max: 250 })
      .withMessage('Address must be between 5 and 250 characters.'),
    body('postalCode')
      .optional()
      .trim()
      .matches(/^[A-Za-z0-9\-\s]{4,12}$/)
      .withMessage('Please provide a valid postal code.'),
    body('addressType')
      .optional()
      .isIn(['Home', 'Work', 'Other'])
      .withMessage('Address type must be Home, Work, or Other.'),
  ],
  updateAddress
);
router.patch('/:id/default', setDefaultAddress);
router.delete('/:id', deleteAddress);

export default router;
