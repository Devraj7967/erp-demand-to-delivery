import express from 'express';
import {
  createStockAdjustment,
  getInventoryLedger
} from '../controllers/inventoryController.js';
import { authorize, protect } from '../middleware/authMiddleware.js';
import { COMPANY_ROLE_OPTIONS, ROLES } from '../utils/constants.js';

const router = express.Router();

router.get('/', protect, authorize(...COMPANY_ROLE_OPTIONS), getInventoryLedger);
router.post(
  '/adjust',
  protect,
  authorize(
    ROLES.COMPANY_ADMIN,
    ROLES.PURCHASE_USER,
    ROLES.MANUFACTURING_USER,
    ROLES.INVENTORY_MANAGER
  ),
  createStockAdjustment
);

export default router;
