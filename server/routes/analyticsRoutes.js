import express from 'express';
import { authenticateUser, requireAdmin } from '../middleware/authMiddleware.js';
import {
  getAnalyticsOverview,
  getRevenueAnalytics,
  getOrderAnalytics,
  getCustomerAnalytics,
  getProductAnalytics,
  getServiceAnalytics,
} from '../controllers/analyticsController.js';

const router = express.Router();

// All analytics endpoints require authenticated administrator access
router.use(authenticateUser, requireAdmin);

router.get('/overview', getAnalyticsOverview);
router.get('/revenue', getRevenueAnalytics);
router.get('/orders', getOrderAnalytics);
router.get('/customers', getCustomerAnalytics);
router.get('/products', getProductAnalytics);
router.get('/services', getServiceAnalytics);

export default router;
