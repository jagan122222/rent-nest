import Property from '../models/Property.js';
import asyncHandler from '../utils/asyncHandler.js';

export const getWishlist = asyncHandler(async (req, res) => {
  await req.user.populate({
    path: 'wishlist',
    populate: {
      path: 'owner',
      select: 'name email phone ownerVerification.status ownerVerification.businessName',
    },
  });

  const properties = (req.user.wishlist || []).filter(Boolean);

  return res.json({
    success: true,
    wishlist: properties,
    wishlistIds: properties.map((p) => String(p._id)),
  });
});

export const toggleWishlist = asyncHandler(async (req, res) => {
  const { propertyId } = req.params;
  const property = await Property.findById(propertyId);
  if (!property) {
    return res.status(404).json({ success: false, message: 'Property not found' });
  }

  const existingIndex = req.user.wishlist.findIndex(
    (id) => String(id) === String(propertyId)
  );

  let saved;
  if (existingIndex >= 0) {
    req.user.wishlist.splice(existingIndex, 1);
    saved = false;
  } else {
    req.user.wishlist.push(property._id);
    saved = true;
  }

  await req.user.save();

  return res.json({
    success: true,
    saved,
    wishlistIds: req.user.wishlist.map((id) => String(id)),
  });
});
