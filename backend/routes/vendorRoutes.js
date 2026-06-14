import express from 'express';
import { createVendor, getVendors, updateVendor } from '../controllers/vendorController.js';
import { authorize, protect } from '../middleware/authMiddleware.js';
import { COMPANY_ROLE_OPTIONS, ROLES } from '../utils/constants.js';

const router = express.Router();

router
  .route('/')
  .get(protect, authorize(...COMPANY_ROLE_OPTIONS), getVendors)
  .post(
    protect,
    authorize(ROLES.COMPANY_ADMIN, ROLES.PURCHASE_USER),
    createVendor
  );

router.put(
  '/:id',
  protect,
  authorize(ROLES.COMPANY_ADMIN, ROLES.PURCHASE_USER),
  updateVendor
);

export default router;
