import express from 'express';
import {
  createUser,
  getUsers,
  resetUserPassword,
  updateUser,
  updateUserStatus
} from '../controllers/userController.js';
import { authorize, protect } from '../middleware/authMiddleware.js';
import { ROLES } from '../utils/constants.js';

const router = express.Router();

router
  .route('/')
  .get(protect, authorize(ROLES.COMPANY_ADMIN), getUsers)
  .post(protect, authorize(ROLES.COMPANY_ADMIN), createUser);

router.put('/:id', protect, authorize(ROLES.COMPANY_ADMIN), updateUser);
router.patch('/:id/status', protect, authorize(ROLES.COMPANY_ADMIN), updateUserStatus);
router.post('/:id/reset-password', protect, authorize(ROLES.COMPANY_ADMIN), resetUserPassword);

export default router;
