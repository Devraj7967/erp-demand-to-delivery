import express from 'express';
import {
  completeWorkOrderById,
  getWorkOrderById,
  getWorkOrders,
  startWorkOrderById
} from '../controllers/workOrderController.js';
import { authorize, protect } from '../middleware/authMiddleware.js';
import { COMPANY_ROLE_OPTIONS, ROLES } from '../utils/constants.js';

const router = express.Router();

router.route('/').get(protect, authorize(...COMPANY_ROLE_OPTIONS), getWorkOrders);

router.route('/:id').get(protect, authorize(...COMPANY_ROLE_OPTIONS), getWorkOrderById);

router.post(
  '/:id/start',
  protect,
  authorize(
    ROLES.COMPANY_ADMIN,
    ROLES.MANUFACTURING_USER,
    ROLES.INVENTORY_MANAGER
  ),
  startWorkOrderById
);

router.post(
  '/:id/complete',
  protect,
  authorize(
    ROLES.COMPANY_ADMIN,
    ROLES.MANUFACTURING_USER,
    ROLES.INVENTORY_MANAGER
  ),
  completeWorkOrderById
);

export default router;
