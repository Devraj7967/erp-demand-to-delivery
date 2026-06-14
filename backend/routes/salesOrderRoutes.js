import express from 'express';
import {
  confirmSalesOrderById,
  createSalesOrder,
  deliverSalesOrderById,
  getSalesOrders
} from '../controllers/salesOrderController.js';
import { authorize, protect } from '../middleware/authMiddleware.js';
import { COMPANY_ROLE_OPTIONS, ROLES } from '../utils/constants.js';

const router = express.Router();

router
  .route('/')
  .get(protect, authorize(...COMPANY_ROLE_OPTIONS), getSalesOrders)
  .post(
    protect,
    authorize(ROLES.COMPANY_ADMIN, ROLES.SALES_USER),
    createSalesOrder
  );

router.post(
  '/:id/confirm',
  protect,
  authorize(ROLES.COMPANY_ADMIN, ROLES.SALES_USER),
  confirmSalesOrderById
);

router.post(
  '/:id/deliver',
  protect,
  authorize(
    ROLES.COMPANY_ADMIN,
    ROLES.SALES_USER,
    ROLES.INVENTORY_MANAGER
  ),
  deliverSalesOrderById
);

export default router;
