import express from 'express';
import { body } from 'express-validator';
import {
  authenticateUser,
  authorizeRoles,
  requireApprovedGardener,
} from '../middleware/authMiddleware.js';
import {
  getMyGardenerServices,
  createGardenerService,
  updateGardenerService,
  deactivateGardenerService,
} from '../controllers/serviceController.js';

const router = express.Router();

router.use(
  authenticateUser,
  authorizeRoles('gardener'),
  requireApprovedGardener
);

const serviceValidation = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Service name is required.')
    .isLength({ min: 2, max: 120 })
    .withMessage('Service name must be between 2 and 120 characters.'),
  body('description')
    .trim()
    .notEmpty()
    .withMessage('Description is required.')
    .isLength({ min: 10, max: 1000 })
    .withMessage('Description must be between 10 and 1000 characters.'),
  body('category')
    .isIn([
      'Home Gardening',
      'Lawn Maintenance',
      'Plant Care',
      'Pruning Services',
    ])
    .withMessage('Please select a valid service category.'),
  body('price')
    .isFloat({ min: 1 })
    .withMessage('Price must be at least 1 INR.'),
  body('pricingType')
    .optional()
    .isIn(['hourly', 'fixed'])
    .withMessage('Pricing type must be hourly or fixed.'),
  body('duration').trim().notEmpty().withMessage('Duration is required.'),
];

router.get('/', getMyGardenerServices);
router.post('/', serviceValidation, createGardenerService);
router.patch(
  '/:id',
  [
    body('name')
      .optional()
      .trim()
      .isLength({ min: 2, max: 120 })
      .withMessage('Service name must be between 2 and 120 characters.'),
    body('description')
      .optional()
      .trim()
      .isLength({ min: 10, max: 1000 })
      .withMessage('Description must be between 10 and 1000 characters.'),
    body('price')
      .optional()
      .isFloat({ min: 1 })
      .withMessage('Price must be at least 1 INR.'),
    body('pricingType')
      .optional()
      .isIn(['hourly', 'fixed'])
      .withMessage('Pricing type must be hourly or fixed.'),
  ],
  updateGardenerService
);
router.delete('/:id', deactivateGardenerService);

export default router;
