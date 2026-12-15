import express from 'express';
import { body } from 'express-validator';
import { authenticateUser, authorizeRoles } from '../middleware/authMiddleware.js';
import {
  createBooking,
  getMyBookings,
  getMyBookingById,
  cancelMyBooking,
} from '../controllers/bookingController.js';

const router = express.Router();

router.use(authenticateUser, authorizeRoles('customer'));

const bookingValidation = [
  body('serviceId').notEmpty().withMessage('Service selection is required.'),
  body('scheduledDate')
    .trim()
    .notEmpty()
    .withMessage('Scheduled date is required.'),
  body('scheduledTime')
    .trim()
    .notEmpty()
    .withMessage('Scheduled time slot is required.'),
  body('address')
    .trim()
    .notEmpty()
    .withMessage('Service address is required.')
    .isLength({ min: 5, max: 250 })
    .withMessage('Address must be between 5 and 250 characters.'),
  body('city').trim().notEmpty().withMessage('City is required.'),
  body('postalCode')
    .trim()
    .notEmpty()
    .withMessage('Postal code is required.')
    .matches(/^[A-Za-z0-9\-\s]{4,12}$/)
    .withMessage('Please provide a valid postal code.'),
];

router.post('/', bookingValidation, createBooking);
router.get('/my-bookings', getMyBookings);
router.get('/:id', getMyBookingById);
router.patch('/:id/cancel', cancelMyBooking);

export default router;
