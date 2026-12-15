import express from 'express';
import {
  getAdminDashboard,
  getOwnerVerifications,
  reviewOwnerVerification,
  getAdminProperties,
  reviewPropertyVerification,
  getAllUsers,
  updateUserRole,
  deleteUser,
  getAllBookings,
} from '../controllers/adminController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.use(protect, authorize('admin'));
router.get('/dashboard', getAdminDashboard);
router.get('/owners', getOwnerVerifications);
router.patch('/owners/:userId/verify', reviewOwnerVerification);
router.get('/properties', getAdminProperties);
router.patch('/properties/:propertyId/verify', reviewPropertyVerification);
router.get('/users', getAllUsers);
router.patch('/users/:userId', updateUserRole);
router.delete('/users/:userId', deleteUser);
router.get('/bookings', getAllBookings);

export default router;
