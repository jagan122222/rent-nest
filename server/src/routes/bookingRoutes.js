import express from 'express';
import {
  createBooking,
  getMyBookings,
  cancelBooking,
  updateBookingStatus,
} from '../controllers/bookingController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);
router.post('/', authorize('tenant'), createBooking);
router.get('/', getMyBookings);
router.patch('/:id/cancel', authorize('tenant', 'admin'), cancelBooking);
router.patch('/:id/status', authorize('owner', 'admin'), updateBookingStatus);

export default router;
