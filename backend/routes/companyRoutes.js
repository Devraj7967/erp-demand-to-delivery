import express from 'express';
import { getCompanies, updateCompanyStatusById } from '../controllers/companyController.js';
import { authorize, protect } from '../middleware/authMiddleware.js';
import { ROLES } from '../utils/constants.js';

const router = express.Router();

router.get('/', protect, authorize(ROLES.SUPER_ADMIN), getCompanies);
router.patch('/:id/status', protect, authorize(ROLES.SUPER_ADMIN), updateCompanyStatusById);

export default router;
