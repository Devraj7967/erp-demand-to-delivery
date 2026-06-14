import express from 'express';
import {
  cancelManufacturingOrderById,
  completeManufacturingOrderById,
  confirmManufacturingOrderById,
  createManufacturingOrder,
  getManufacturingLookupsController,
  getManufacturingOrderById,
  getManufacturingOrders,
  startManufacturingOrderById,
  updateManufacturingOrder
} from '../controllers/manufacturingOrderController.js';
import { authorize, protect } from '../middleware/authMiddleware.js';
import { COMPANY_ROLE_OPTIONS, ROLES } from '../utils/constants.js';

const router = express.Router();

router.get(
  '/lookups',
  protect,
  authorize(...COMPANY_ROLE_OPTIONS),
  getManufacturingLookupsController
);

router
  .route('/')
  .get(protect, authorize(...COMPANY_ROLE_OPTIONS), getManufacturingOrders)
  .post(
    protect,
    authorize(
      ROLES.COMPANY_ADMIN,
      ROLES.MANUFACTURING_USER,
      ROLES.INVENTORY_MANAGER
    ),
    createManufacturingOrder
  );

router
  .route('/:id')
  .get(protect, authorize(...COMPANY_ROLE_OPTIONS), getManufacturingOrderById)
  .put(
    protect,
    authorize(
      ROLES.COMPANY_ADMIN,
      ROLES.MANUFACTURING_USER,
      ROLES.INVENTORY_MANAGER
    ),
    updateManufacturingOrder
  );

router.post(
  '/:id/confirm',
  protect,
  authorize(
    ROLES.COMPANY_ADMIN,
    ROLES.MANUFACTURING_USER,
    ROLES.INVENTORY_MANAGER
  ),
  confirmManufacturingOrderById
);

router.post(
  '/:id/start',
  protect,
  authorize(
    ROLES.COMPANY_ADMIN,
    ROLES.MANUFACTURING_USER,
    ROLES.INVENTORY_MANAGER
  ),
  startManufacturingOrderById
);

router.post(
  '/:id/complete',
  protect,
  authorize(
    ROLES.COMPANY_ADMIN,
    ROLES.MANUFACTURING_USER,
    ROLES.INVENTORY_MANAGER
  ),
  completeManufacturingOrderById
);

router.post(
  '/:id/cancel',
  protect,
  authorize(ROLES.COMPANY_ADMIN, ROLES.MANUFACTURING_USER),
  cancelManufacturingOrderById
);

export default router;
