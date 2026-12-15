import express from 'express';
import { body } from 'express-validator';
import {
  authenticateUser,
  authorizeRoles,
  requireApprovedVendor,
  requireApprovedGardener,
  requireAdmin,
} from '../middleware/authMiddleware.js';
import {
  getCustomerDashboard,
  updateCustomerProfile,
  getVendorDashboard,
  createVendorProduct,
  updateVendorProduct,
  deleteVendorProduct,
  getGardenerDashboard,
  updateGardenerSettings,
  getAdminDashboard,
  getAdminOrders,
  getAdminBookings,
  updateUserApproval,
  updateUserStatus,
  adminDeleteProduct,
} from '../controllers/dashboardController.js';

const router = express.Router();

// All dashboard routes require an authenticated user
router.use(authenticateUser);

// Customer routes
router.get('/customer', authorizeRoles('customer'), getCustomerDashboard);
router.patch(
  '/customer/profile',
  authorizeRoles('customer'),
  [
    body('name')
      .optional()
      .trim()
      .isLength({ min: 2, max: 80 })
      .withMessage('Name must be between 2 and 80 characters.'),
    body('phone')
      .optional({ values: 'falsy' })
      .trim()
      .isLength({ min: 7, max: 20 })
      .withMessage('Please provide a valid phone number.'),
    body('address')
      .optional()
      .trim()
      .isLength({ max: 250 })
      .withMessage('Address cannot exceed 250 characters.'),
  ],
  updateCustomerProfile
);

// Vendor routes (requires approved vendor)
const productValidation = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Product name is required.')
    .isLength({ min: 2, max: 120 })
    .withMessage('Product name must be between 2 and 120 characters.'),
  body('category')
    .isIn([
      'Indoor Plants',
      'Outdoor Plants',
      'Flowering Plants',
      'Seeds',
      'Pots & Planters',
      'Gardening Tools',
    ])
    .withMessage('Please select a valid category.'),
  body('price')
    .isFloat({ min: 1 })
    .withMessage('Price must be at least 1 INR.'),
  body('stock')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Stock must be a non-negative integer.'),
];

router.get(
  '/vendor',
  authorizeRoles('vendor'),
  requireApprovedVendor,
  getVendorDashboard
);
router.post(
  '/vendor/products',
  authorizeRoles('vendor'),
  requireApprovedVendor,
  productValidation,
  createVendorProduct
);
router.patch(
  '/vendor/products/:id',
  authorizeRoles('vendor'),
  requireApprovedVendor,
  [
    body('name')
      .optional()
      .trim()
      .isLength({ min: 2, max: 120 })
      .withMessage('Product name must be between 2 and 120 characters.'),
    body('price')
      .optional()
      .isFloat({ min: 1 })
      .withMessage('Price must be at least 1 INR.'),
    body('stock')
      .optional()
      .isInt({ min: 0 })
      .withMessage('Stock must be a non-negative integer.'),
  ],
  updateVendorProduct
);
router.delete(
  '/vendor/products/:id',
  authorizeRoles('vendor'),
  requireApprovedVendor,
  deleteVendorProduct
);

// Gardener routes (requires approved gardener)
router.get(
  '/gardener',
  authorizeRoles('gardener'),
  requireApprovedGardener,
  getGardenerDashboard
);
router.patch(
  '/gardener/settings',
  authorizeRoles('gardener'),
  requireApprovedGardener,
  [
    body('hourlyRate')
      .optional()
      .isFloat({ min: 0 })
      .withMessage('Hourly rate must be a non-negative number.'),
  ],
  updateGardenerSettings
);

// Admin routes
router.get('/admin', requireAdmin, getAdminDashboard);
router.get('/admin/orders', requireAdmin, getAdminOrders);
router.get('/admin/bookings', requireAdmin, getAdminBookings);
router.patch('/admin/users/:id/approval', requireAdmin, updateUserApproval);
router.patch('/admin/users/:id/status', requireAdmin, updateUserStatus);
router.delete('/admin/products/:id', requireAdmin, adminDeleteProduct);

export default router;
