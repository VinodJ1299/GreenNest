import express from 'express';
import { authenticateUser, authorizeRoles } from '../middleware/authMiddleware.js';
import {
  getCart,
  addCartItem,
  updateCartItemQuantity,
  removeCartItem,
  clearCart,
} from '../controllers/cartController.js';

const router = express.Router();

// Only authenticated customers can access customer cart endpoints
router.use(authenticateUser, authorizeRoles('customer'));

router.get('/', getCart);
router.post('/items', addCartItem);
router.patch('/items/:productId', updateCartItemQuantity);
router.delete('/items/:productId', removeCartItem);
router.delete('/', clearCart);

export default router;
