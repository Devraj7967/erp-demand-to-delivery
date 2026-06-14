import express from 'express';
import {
  confirmPurchaseOrderById,
  createPurchaseOrder,
  getPurchaseOrders,
  receivePurchaseOrderById
} from '../controllers/purchaseOrderController.js';
import { authorize, protect } from '../middleware/authMiddleware.js';
import { COMPANY_ROLE_OPTIONS, ROLES } from '../utils/constants.js';

const router = express.Router();

router
  .route('/')
  .get(protect, authorize(...COMPANY_ROLE_OPTIONS), getPurchaseOrders)
  .post(
    protect,
    authorize(ROLES.COMPANY_ADMIN, ROLES.PURCHASE_USER),
    createPurchaseOrder
  );

router.post(
  '/:id/confirm',
  protect,
  authorize(ROLES.COMPANY_ADMIN, ROLES.PURCHASE_USER),
  confirmPurchaseOrderById
);

router.post(
  '/:id/receive',
  protect,
  authorize(
    ROLES.COMPANY_ADMIN,
    ROLES.PURCHASE_USER,
    ROLES.INVENTORY_MANAGER
  ),
  receivePurchaseOrderById
);

export default router;
