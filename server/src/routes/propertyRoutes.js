import express from 'express';
import {
  getPublicProperties,
  getFilterOptions,
  getPropertyById,
  createProperty,
  getOwnerProperties,
  updateProperty,
  toggleAvailability,
  deleteProperty,
  uploadImages,
} from '../controllers/propertyController.js';
import { protect, optionalAuth, authorize } from '../middleware/auth.js';
import { uploadPropertyImages } from '../middleware/upload.js';

const router = express.Router();

router.get('/', getPublicProperties);
router.get('/filters', getFilterOptions);
router.get('/owner/my', protect, authorize('owner', 'admin'), getOwnerProperties);
router.post(
  '/upload',
  protect,
  authorize('owner', 'admin'),
  uploadPropertyImages.array('images', 10),
  uploadImages
);
router.get('/:id', optionalAuth, getPropertyById);
router.post(
  '/',
  protect,
  authorize('owner', 'admin'),
  uploadPropertyImages.array('images', 10),
  createProperty
);
router.put(
  '/:id',
  protect,
  authorize('owner', 'admin'),
  uploadPropertyImages.array('images', 10),
  updateProperty
);
router.patch('/:id/availability', protect, authorize('owner', 'admin'), toggleAvailability);
router.delete('/:id', protect, authorize('owner', 'admin'), deleteProperty);

export default router;
