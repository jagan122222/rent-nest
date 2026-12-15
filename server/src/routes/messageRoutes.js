import express from 'express';
import {
  getMessagesByEnquiry,
  sendMessage,
  getUnreadSummary,
} from '../controllers/messageController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);
router.get('/unread/summary', getUnreadSummary);
router.get('/:enquiryId', getMessagesByEnquiry);
router.post('/:enquiryId', sendMessage);

export default router;
