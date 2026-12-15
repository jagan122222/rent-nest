import mongoose from 'mongoose';
import Property from '../models/Property.js';
import asyncHandler from '../utils/asyncHandler.js';

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const getPublicProperties = asyncHandler(async (req, res) => {
  const {
    q,
    city,
    locality,
    category,
    listingType,
    bhk,
    furnishingStatus,
    availabilityStatus,
    minPrice,
    maxPrice,
    sort = 'newest',
    page = 1,
    limit = 12,
  } = req.query;

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 12));
  const skip = (pageNum - 1) * limitNum;

  const matchStage = {
    verificationStatus: 'approved',
  };

  if (city) {
    matchStage['address.city'] = { $regex: escapeRegex(city.trim()), $options: 'i' };
  }
  if (locality) {
    matchStage['address.locality'] = { $regex: escapeRegex(locality.trim()), $options: 'i' };
  }
  if (category) {
    matchStage.category = category;
  }
  if (listingType) {
    matchStage.listingType = listingType;
  }
  if (bhk) {
    if (bhk === '3BHK+') {
      matchStage.bhk = { $in: ['3BHK', '4BHK+'] };
    } else {
      matchStage.bhk = bhk;
    }
  }
  if (furnishingStatus) {
    matchStage.furnishingStatus = furnishingStatus;
  }
  if (availabilityStatus) {
    matchStage.availabilityStatus = availabilityStatus;
  }

  if (minPrice !== undefined || maxPrice !== undefined) {
    const priceFilter = {};
    if (minPrice !== '' && !Number.isNaN(Number(minPrice))) {
      priceFilter.$gte = Number(minPrice);
    }
    if (maxPrice !== '' && !Number.isNaN(Number(maxPrice))) {
      priceFilter.$lte = Number(maxPrice);
    }
    if (Object.keys(priceFilter).length > 0) {
      matchStage.rentAmount = priceFilter;
    }
  }

  if (q && q.trim()) {
    const regex = new RegExp(escapeRegex(q.trim()), 'i');
    matchStage.$or = [
      { title: regex },
      { description: regex },
      { 'address.locality': regex },
      { 'address.city': regex },
      { 'address.state': regex },
      { amenities: regex },
    ];
  }

  let sortStage = { createdAt: -1 };
  if (sort === 'price_asc') sortStage = { rentAmount: 1, createdAt: -1 };
  else if (sort === 'price_desc') sortStage = { rentAmount: -1, createdAt: -1 };
  else if (sort === 'area_desc') sortStage = { carpetArea: -1, createdAt: -1 };

  const pipeline = [
    { $match: matchStage },
    {
      $lookup: {
        from: 'users',
        localField: 'owner',
        foreignField: '_id',
        as: 'ownerDoc',
      },
    },
    { $unwind: '$ownerDoc' },
    {
      $match: {
        'ownerDoc.isActive': true,
        'ownerDoc.ownerVerification.status': 'approved',
      },
    },
    {
      $addFields: {
        owner: {
          _id: '$ownerDoc._id',
          name: '$ownerDoc.name',
          email: '$ownerDoc.email',
          phone: '$ownerDoc.phone',
          ownerVerification: {
            status: '$ownerDoc.ownerVerification.status',
            businessName: '$ownerDoc.ownerVerification.businessName',
          },
        },
      },
    },
    { $project: { ownerDoc: 0 } },
    { $sort: sortStage },
    {
      $facet: {
        properties: [{ $skip: skip }, { $limit: limitNum }],
        totalCount: [{ $count: 'count' }],
      },
    },
  ];

  const [result] = await Property.aggregate(pipeline);
  const properties = result?.properties || [];
  const total = result?.totalCount?.[0]?.count || 0;

  return res.json({
    success: true,
    properties,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total,
      totalPages: Math.ceil(total / limitNum) || 1,
    },
  });
});

export const getFilterOptions = asyncHandler(async (_req, res) => {
  const [summary] = await Property.aggregate([
    { $match: { verificationStatus: 'approved' } },
    {
      $lookup: {
        from: 'users',
        localField: 'owner',
        foreignField: '_id',
        as: 'ownerDoc',
      },
    },
    { $unwind: '$ownerDoc' },
    {
      $match: {
        'ownerDoc.isActive': true,
        'ownerDoc.ownerVerification.status': 'approved',
      },
    },
    {
      $group: {
        _id: null,
        cities: { $addToSet: '$address.city' },
        localities: { $addToSet: '$address.locality' },
        minPrice: { $min: '$rentAmount' },
        maxPrice: { $max: '$rentAmount' },
      },
    },
  ]);

  return res.json({
    success: true,
    cities: (summary?.cities || []).filter(Boolean).sort(),
    localities: (summary?.localities || []).filter(Boolean).sort(),
    minPrice: summary?.minPrice || 0,
    maxPrice: summary?.maxPrice || 0,
  });
});

export const getPropertyById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ success: false, message: 'Invalid property ID' });
  }

  const property = await Property.findById(id).populate(
    'owner',
    'name email phone ownerVerification.status ownerVerification.businessName isActive'
  );

  if (!property) {
    return res.status(404).json({ success: false, message: 'Property not found' });
  }

  const isPubliclyVisible =
    property.verificationStatus === 'approved' &&
    property.owner?.isActive &&
    property.owner?.ownerVerification?.status === 'approved';

  const isOwner = req.user && property.owner && String(property.owner._id) === String(req.user._id);
  const isAdmin = req.user && req.user.role === 'admin';

  if (!isPubliclyVisible && !isOwner && !isAdmin) {
    return res.status(403).json({
      success: false,
      message: 'This property is pending verification and not publicly available yet',
    });
  }

  if (isPubliclyVisible && !isOwner) {
    await Property.updateOne({ _id: property._id }, { $inc: { viewsCount: 1 } });
    property.viewsCount += 1;
  }

  return res.json({
    success: true,
    property,
  });
});

export const uploadImages = asyncHandler(async (req, res) => {
  const files = req.files || [];
  const urls = files.map((f) => `/uploads/${f.filename}`);
  return res.status(201).json({
    success: true,
    urls,
  });
});

export const createProperty = asyncHandler(async (req, res) => {
  const {
    title,
    description,
    category,
    listingType,
    bhk,
    furnishingStatus,
    carpetArea,
    rentAmount,
    securityDeposit,
    maintenanceCharges,
    address,
    contactInfo,
    amenities,
    images,
    availabilityStatus,
  } = req.body;

  const uploadedPaths = (req.files || []).map((f) => `/uploads/${f.filename}`);
  const parsedImages = Array.isArray(images)
    ? images.filter(Boolean)
    : typeof images === 'string' && images.trim()
      ? images.split(',').map((s) => s.trim()).filter(Boolean)
      : [];

  const parsedAmenities = Array.isArray(amenities)
    ? amenities.filter(Boolean)
    : typeof amenities === 'string' && amenities.trim()
      ? amenities.split(',').map((s) => s.trim()).filter(Boolean)
      : [];

  const parsedAddress = typeof address === 'string' ? JSON.parse(address) : address || {};
  const parsedContact =
    typeof contactInfo === 'string' ? JSON.parse(contactInfo) : contactInfo || {};

  const property = await Property.create({
    owner: req.user._id,
    title,
    description,
    category,
    listingType,
    bhk: category === 'Residential' ? bhk || '2BHK' : bhk || 'N/A',
    furnishingStatus: furnishingStatus || 'Semi-Furnished',
    carpetArea: Number(carpetArea),
    rentAmount: Number(rentAmount),
    securityDeposit: Number(securityDeposit) || 0,
    maintenanceCharges: Number(maintenanceCharges) || 0,
    address: {
      street: parsedAddress.street || '',
      locality: parsedAddress.locality,
      city: parsedAddress.city,
      state: parsedAddress.state,
      pincode: parsedAddress.pincode || '',
    },
    contactInfo: {
      name: parsedContact.name || req.user.name,
      phone: parsedContact.phone || req.user.phone || 'Not provided',
      email: parsedContact.email || req.user.email,
    },
    amenities: parsedAmenities,
    images: [...uploadedPaths, ...parsedImages],
    availabilityStatus: availabilityStatus || 'Available',
    verificationStatus: 'pending',
  });

  return res.status(201).json({
    success: true,
    property,
    message:
      req.user.ownerVerification?.status === 'approved'
        ? 'Property created and submitted for admin listing approval.'
        : 'Property saved. Note: Both your owner profile and listing require admin approval before going live.',
  });
});

export const getOwnerProperties = asyncHandler(async (req, res) => {
  const properties = await Property.aggregate([
    { $match: { owner: new mongoose.Types.ObjectId(req.user._id) } },
    {
      $lookup: {
        from: 'enquiries',
        localField: '_id',
        foreignField: 'property',
        as: 'enquiries',
      },
    },
    {
      $lookup: {
        from: 'bookings',
        localField: '_id',
        foreignField: 'property',
        as: 'bookings',
      },
    },
    {
      $addFields: {
        enquiriesCount: { $size: '$enquiries' },
        bookingsCount: { $size: '$bookings' },
      },
    },
    { $project: { enquiries: 0, bookings: 0 } },
    { $sort: { createdAt: -1 } },
  ]);

  return res.json({
    success: true,
    properties,
  });
});

export const updateProperty = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const property = await Property.findById(id);
  if (!property) {
    return res.status(404).json({ success: false, message: 'Property not found' });
  }

  const isOwner = String(property.owner) === String(req.user._id);
  if (!isOwner && req.user.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Not authorized to update this property' });
  }

  const updatableFields = [
    'title',
    'description',
    'category',
    'listingType',
    'bhk',
    'furnishingStatus',
    'carpetArea',
    'rentAmount',
    'securityDeposit',
    'maintenanceCharges',
    'address',
    'contactInfo',
    'amenities',
    'images',
    'availabilityStatus',
  ];

  updatableFields.forEach((field) => {
    if (req.body[field] !== undefined) {
      property[field] = req.body[field];
    }
  });

  if (req.files && req.files.length > 0) {
    const newUrls = req.files.map((f) => `/uploads/${f.filename}`);
    property.images = [...(property.images || []), ...newUrls];
  }

  if (isOwner && property.verificationStatus === 'rejected') {
    property.verificationStatus = 'pending';
    property.verificationNotes = '';
  }

  await property.save();

  return res.json({
    success: true,
    property,
  });
});

export const toggleAvailability = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const property = await Property.findById(id);
  if (!property) {
    return res.status(404).json({ success: false, message: 'Property not found' });
  }

  const isOwner = String(property.owner) === String(req.user._id);
  if (!isOwner && req.user.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Not authorized to update availability' });
  }

  const { availabilityStatus } = req.body;
  if (availabilityStatus) {
    property.availabilityStatus = availabilityStatus;
  } else {
    property.availabilityStatus =
      property.availabilityStatus === 'Available' ? 'Unavailable' : 'Available';
  }

  await property.save();

  return res.json({
    success: true,
    property,
  });
});

export const deleteProperty = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const property = await Property.findById(id);
  if (!property) {
    return res.status(404).json({ success: false, message: 'Property not found' });
  }

  const isOwner = String(property.owner) === String(req.user._id);
  if (!isOwner && req.user.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Not authorized to delete this property' });
  }

  await property.deleteOne();

  return res.json({
    success: true,
    message: 'Property deleted successfully',
  });
});
