import express from 'express';
import {
  createCustomer,
  getCustomers,
  updateCustomer
} from '../controllers/customerController.js';
import { authorize, protect } from '../middleware/authMiddleware.js';
import { COMPANY_ROLE_OPTIONS, ROLES } from '../utils/constants.js';

const router = express.Router();

router
  .route('/')
  .get(protect, authorize(...COMPANY_ROLE_OPTIONS), getCustomers)
  .post(
    protect,
    authorize(ROLES.COMPANY_ADMIN, ROLES.SALES_USER),
    createCustomer
  );

router.put(
  '/:id',
  protect,
  authorize(ROLES.COMPANY_ADMIN, ROLES.SALES_USER),
  updateCustomer
);

export default router;
