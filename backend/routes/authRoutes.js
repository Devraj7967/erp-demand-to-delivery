import express from 'express';
import {
  getCurrentUser,
  loginUser,
  logoutUser,
  registerCompany
} from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/register-company', registerCompany);
router.post('/login', loginUser);
router.post('/logout', logoutUser);
router.get('/me', protect, getCurrentUser);

export default router;
