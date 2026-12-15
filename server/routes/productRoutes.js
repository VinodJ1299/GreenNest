import express from 'express';
import {
  getPublicProducts,
  getPublicProductById,
  getProductCategories,
} from '../controllers/productController.js';

const router = express.Router();

// Register /categories before /:id so it is not matched as an ID
router.get('/categories', getProductCategories);
router.get('/', getPublicProducts);
router.get('/:id', getPublicProductById);

export default router;
