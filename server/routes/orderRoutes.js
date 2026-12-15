import express from 'express';
import { body } from 'express-validator';
import { authenticateUser, authorizeRoles } from '../middleware/authMiddleware.js';
import {
  placeOrder,
  getMyOrders,
  getMyOrderById,
  cancelMyOrder,
} from '../controllers/orderController.js';

const router = express.Router();

router.use(authenticateUser, authorizeRoles('customer'));

const orderValidation = [
  body('fullName')
    .trim()
    .notEmpty()
    .withMessage('Customer name is required.')
    .isLength({ min: 2, max: 80 })
    .withMessage('Name must be between 2 and 80 characters.'),
  body('phone')
    .trim()
    .notEmpty()
    .withMessage('Phone number is required.')
    .matches(/^[0-9+\-\s()]{7,20}$/)
    .withMessage('Please provide a valid phone number.'),
  body('address')
    .trim()
    .notEmpty()
    .withMessage('Delivery address is required.')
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
];

router.post('/', orderValidation, placeOrder);
router.get('/my-orders', getMyOrders);
router.get('/:id', getMyOrderById);
router.patch('/:id/cancel', cancelMyOrder);

export default router;
