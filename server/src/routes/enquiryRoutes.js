import express from 'express';
import {
  createEnquiry,
  getMyEnquiries,
  getEnquiryById,
  updateEnquiryStatus,
} from '../controllers/enquiryController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);
router.post('/', authorize('tenant'), createEnquiry);
router.get('/', getMyEnquiries);
router.get('/:id', getEnquiryById);
router.patch('/:id/status', authorize('owner', 'admin'), updateEnquiryStatus);

export default router;
