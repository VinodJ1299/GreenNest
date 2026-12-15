import express from 'express';
import {
  authenticateUser,
  authorizeRoles,
  requireApprovedGardener,
} from '../middleware/authMiddleware.js';
import {
  getGardenerBookings,
  updateGardenerBookingStatus,
} from '../controllers/bookingController.js';

const router = express.Router();

router.use(
  authenticateUser,
  authorizeRoles('gardener'),
  requireApprovedGardener
);

router.get('/', getGardenerBookings);
router.patch('/:id/status', updateGardenerBookingStatus);

export default router;
