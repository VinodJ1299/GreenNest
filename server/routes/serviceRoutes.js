import express from 'express';
import {
  getServiceCategories,
  getPublicServices,
  getPublicServiceById,
} from '../controllers/serviceController.js';

const router = express.Router();

// Register /categories before /:id
router.get('/categories', getServiceCategories);
router.get('/', getPublicServices);
router.get('/:id', getPublicServiceById);

export default router;
