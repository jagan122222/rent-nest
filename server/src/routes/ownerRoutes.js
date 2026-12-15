import express from 'express';
import {
  getVerificationStatus,
  submitVerification,
  getOwnerDashboard,
} from '../controllers/ownerController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.use(protect, authorize('owner', 'admin'));
router.get('/verification', getVerificationStatus);
router.post('/verification', submitVerification);
router.get('/dashboard', getOwnerDashboard);

export default router;
