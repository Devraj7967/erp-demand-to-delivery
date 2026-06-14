import express from 'express';
import { getAuditLogs } from '../controllers/auditLogController.js';
import { authorize, protect } from '../middleware/authMiddleware.js';
import { ROLES } from '../utils/constants.js';

const router = express.Router();

router.get(
  '/',
  protect,
  authorize(ROLES.COMPANY_ADMIN, ROLES.INVENTORY_MANAGER, ROLES.BUSINESS_OWNER),
  getAuditLogs
);

export default router;
