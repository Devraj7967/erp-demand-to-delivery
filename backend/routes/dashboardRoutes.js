import express from 'express';
import { getDashboardSummary } from '../controllers/dashboardController.js';
import { authorize, protect } from '../middleware/authMiddleware.js';
import { COMPANY_ROLE_OPTIONS } from '../utils/constants.js';

const router = express.Router();

router.get('/summary', protect, authorize(...COMPANY_ROLE_OPTIONS), getDashboardSummary);

export default router;
