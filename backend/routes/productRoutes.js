import express from 'express';
import {
  createProduct,
  deleteProduct,
  getProductById,
  getProducts,
  updateProduct
} from '../controllers/productController.js';
import { authorize, protect } from '../middleware/authMiddleware.js';
import { COMPANY_ROLE_OPTIONS, ROLES } from '../utils/constants.js';

const router = express.Router();

router
  .route('/')
  .get(protect, authorize(...COMPANY_ROLE_OPTIONS), getProducts)
  .post(protect, authorize(...COMPANY_ROLE_OPTIONS), createProduct);

router
  .route('/:id')
  .get(protect, authorize(...COMPANY_ROLE_OPTIONS), getProductById)
  .put(protect, authorize(...COMPANY_ROLE_OPTIONS), updateProduct)
  .delete(protect, authorize(ROLES.COMPANY_ADMIN, ROLES.BUSINESS_OWNER), deleteProduct);

export default router;
