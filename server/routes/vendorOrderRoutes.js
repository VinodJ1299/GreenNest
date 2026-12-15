import express from 'express';
import {
  authenticateUser,
  authorizeRoles,
  requireApprovedVendor,
} from '../middleware/authMiddleware.js';
import {
  getVendorOrders,
  updateVendorOrderStatus,
} from '../controllers/orderController.js';

const router = express.Router();

router.use(authenticateUser, authorizeRoles('vendor'), requireApprovedVendor);

router.get('/', getVendorOrders);
router.patch('/:orderId/status', updateVendorOrderStatus);

export default router;
