import express from 'express';
import {
  createBoM,
  deleteBoM,
  getBoMById,
  getBoMs,
  updateBoM
} from '../controllers/bomController.js';
import { authorize, protect } from '../middleware/authMiddleware.js';
import { COMPANY_ROLE_OPTIONS, ROLES } from '../utils/constants.js';

const router = express.Router();

router
  .route('/')
  .get(protect, authorize(...COMPANY_ROLE_OPTIONS), getBoMs)
  .post(
    protect,
    authorize(
      ROLES.COMPANY_ADMIN,
      ROLES.MANUFACTURING_USER,
      ROLES.INVENTORY_MANAGER
    ),
    createBoM
  );

router
  .route('/:id')
  .get(protect, authorize(...COMPANY_ROLE_OPTIONS), getBoMById)
  .put(
    protect,
    authorize(
      ROLES.COMPANY_ADMIN,
      ROLES.MANUFACTURING_USER,
      ROLES.INVENTORY_MANAGER
    ),
    updateBoM
  )
  .delete(
    protect,
    authorize(ROLES.COMPANY_ADMIN, ROLES.MANUFACTURING_USER),
    deleteBoM
  );

export default router;
