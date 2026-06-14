import express from 'express';
import {
  createWorkCenter,
  deleteWorkCenter,
  getWorkCenterById,
  getWorkCenters,
  updateWorkCenter
} from '../controllers/workCenterController.js';
import { authorize, protect } from '../middleware/authMiddleware.js';
import { COMPANY_ROLE_OPTIONS, ROLES } from '../utils/constants.js';

const router = express.Router();

router
  .route('/')
  .get(protect, authorize(...COMPANY_ROLE_OPTIONS), getWorkCenters)
  .post(
    protect,
    authorize(ROLES.COMPANY_ADMIN, ROLES.MANUFACTURING_USER),
    createWorkCenter
  );

router
  .route('/:id')
  .get(protect, authorize(...COMPANY_ROLE_OPTIONS), getWorkCenterById)
  .put(
    protect,
    authorize(ROLES.COMPANY_ADMIN, ROLES.MANUFACTURING_USER),
    updateWorkCenter
  )
  .delete(
    protect,
    authorize(ROLES.COMPANY_ADMIN, ROLES.MANUFACTURING_USER),
    deleteWorkCenter
  );

export default router;
