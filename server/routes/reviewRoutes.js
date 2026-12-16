import express from 'express';
import { body } from 'express-validator';
import {
  authenticateUser,
  authorizeRoles,
  requireAdmin,
} from '../middleware/authMiddleware.js';
import {
  getProductReviews,
  getServiceReviews,
  checkReviewEligibility,
  createProductReview,
  createServiceReview,
  getMyReviews,
  updateMyReview,
  deleteMyReview,
  getAdminReviews,
  moderateReview,
  adminDeleteReview,
} from '../controllers/reviewController.js';

const router = express.Router();

const reviewInputValidation = [
  body('rating')
    .notEmpty()
    .withMessage('Rating is required.')
    .isInt({ min: 1, max: 5 })
    .withMessage('Rating must be an integer between 1 and 5.'),
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Review title is required.')
    .isLength({ min: 2, max: 120 })
    .withMessage('Title must be between 2 and 120 characters.'),
  body('comment')
    .trim()
    .notEmpty()
    .withMessage('Review comment is required.')
    .isLength({ min: 5, max: 1000 })
    .withMessage('Comment must be between 5 and 1000 characters.'),
];

const reviewUpdateValidation = [
  body('rating')
    .optional()
    .isInt({ min: 1, max: 5 })
    .withMessage('Rating must be an integer between 1 and 5.'),
  body('title')
    .optional()
    .trim()
    .isLength({ min: 2, max: 120 })
    .withMessage('Title must be between 2 and 120 characters.'),
  body('comment')
    .optional()
    .trim()
    .isLength({ min: 5, max: 1000 })
    .withMessage('Comment must be between 5 and 1000 characters.'),
];

// Public routes
router.get('/products/:productId', getProductReviews);
router.get('/services/:serviceId', getServiceReviews);

// Admin routes (registered before /:id)
router.get('/admin', authenticateUser, requireAdmin, getAdminReviews);
router.patch(
  '/admin/:id/moderation',
  authenticateUser,
  requireAdmin,
  moderateReview
);
router.delete('/admin/:id', authenticateUser, requireAdmin, adminDeleteReview);

// Customer routes
router.get(
  '/eligibility',
  authenticateUser,
  authorizeRoles('customer'),
  checkReviewEligibility
);
router.get(
  '/my-reviews',
  authenticateUser,
  authorizeRoles('customer'),
  getMyReviews
);
router.post(
  '/products',
  authenticateUser,
  authorizeRoles('customer'),
  reviewInputValidation,
  createProductReview
);
router.post(
  '/services',
  authenticateUser,
  authorizeRoles('customer'),
  reviewInputValidation,
  createServiceReview
);
router.patch(
  '/:id',
  authenticateUser,
  authorizeRoles('customer'),
  reviewUpdateValidation,
  updateMyReview
);
router.delete(
  '/:id',
  authenticateUser,
  authorizeRoles('customer'),
  deleteMyReview
);

export default router;
