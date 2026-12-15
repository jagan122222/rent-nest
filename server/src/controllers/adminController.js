import User from '../models/User.js';
import Property from '../models/Property.js';
import Enquiry from '../models/Enquiry.js';
import Booking from '../models/Booking.js';
import Message from '../models/Message.js';
import asyncHandler from '../utils/asyncHandler.js';

export const getAdminDashboard = asyncHandler(async (_req, res) => {
  const [userStats] = await User.aggregate([
    {
      $group: {
        _id: null,
        totalUsers: { $sum: 1 },
        tenants: { $sum: { $cond: [{ $eq: ['$role', 'tenant'] }, 1, 0] } },
        owners: { $sum: { $cond: [{ $eq: ['$role', 'owner'] }, 1, 0] } },
        admins: { $sum: { $cond: [{ $eq: ['$role', 'admin'] }, 1, 0] } },
        verifiedOwners: {
          $sum: {
            $cond: [
              {
                $and: [
                  { $eq: ['$role', 'owner'] },
                  { $eq: ['$ownerVerification.status', 'approved'] },
                ],
              },
              1,
              0,
            ],
          },
        },
        pendingOwnerVerifications: {
          $sum: {
            $cond: [
              {
                $and: [
                  { $eq: ['$role', 'owner'] },
                  { $eq: ['$ownerVerification.status', 'pending'] },
                ],
              },
              1,
              0,
            ],
          },
        },
      },
    },
  ]);

  const [propertyStats] = await Property.aggregate([
    {
      $facet: {
        summary: [
          {
            $group: {
              _id: null,
              totalProperties: { $sum: 1 },
              approvedProperties: {
                $sum: { $cond: [{ $eq: ['$verificationStatus', 'approved'] }, 1, 0] },
              },
              pendingProperties: {
                $sum: { $cond: [{ $eq: ['$verificationStatus', 'pending'] }, 1, 0] },
              },
              rejectedProperties: {
                $sum: { $cond: [{ $eq: ['$verificationStatus', 'rejected'] }, 1, 0] },
              },
              activeListings: {
                $sum: {
                  $cond: [
                    {
                      $and: [
                        { $eq: ['$verificationStatus', 'approved'] },
                        { $eq: ['$availabilityStatus', 'Available'] },
                      ],
                    },
                    1,
                    0,
                  ],
                },
              },
            },
          },
        ],
        byCategory: [
          { $group: { _id: '$category', count: { $sum: 1 } } },
          { $sort: { count: -1 } },
        ],
        byCity: [
          { $group: { _id: '$address.city', count: { $sum: 1 } } },
          { $sort: { count: -1 } },
          { $limit: 6 },
        ],
      },
    },
  ]);

  const [bookingStats] = await Booking.aggregate([
    {
      $group: {
        _id: null,
        totalBookings: { $sum: 1 },
        pendingBookings: { $sum: { $cond: [{ $eq: ['$status', 'Pending'] }, 1, 0] } },
        approvedBookings: { $sum: { $cond: [{ $eq: ['$status', 'Approved'] }, 1, 0] } },
        completedBookings: { $sum: { $cond: [{ $eq: ['$status', 'Completed'] }, 1, 0] } },
        cancelledBookings: { $sum: { $cond: [{ $eq: ['$status', 'Cancelled'] }, 1, 0] } },
        rejectedBookings: { $sum: { $cond: [{ $eq: ['$status', 'Rejected'] }, 1, 0] } },
      },
    },
  ]);

  const [enquiryStats] = await Enquiry.aggregate([
    {
      $group: {
        _id: null,
        totalEnquiries: { $sum: 1 },
        openEnquiries: { $sum: { $cond: [{ $eq: ['$status', 'Open'] }, 1, 0] } },
      },
    },
  ]);

  const propSummary = propertyStats?.summary?.[0] || {};

  return res.json({
    success: true,
    stats: {
      users: userStats || {
        totalUsers: 0,
        tenants: 0,
        owners: 0,
        admins: 0,
        verifiedOwners: 0,
        pendingOwnerVerifications: 0,
      },
      properties: {
        totalProperties: propSummary.totalProperties || 0,
        approvedProperties: propSummary.approvedProperties || 0,
        pendingProperties: propSummary.pendingProperties || 0,
        rejectedProperties: propSummary.rejectedProperties || 0,
        activeListings: propSummary.activeListings || 0,
        byCategory: propertyStats?.byCategory || [],
        byCity: propertyStats?.byCity || [],
      },
      bookings: bookingStats || {
        totalBookings: 0,
        pendingBookings: 0,
        approvedBookings: 0,
        completedBookings: 0,
        cancelledBookings: 0,
        rejectedBookings: 0,
      },
      enquiries: enquiryStats || {
        totalEnquiries: 0,
        openEnquiries: 0,
      },
    },
  });
});

export const getOwnerVerifications = asyncHandler(async (req, res) => {
  const { status } = req.query;
  const filter = { role: 'owner' };
  if (status) {
    filter['ownerVerification.status'] = status;
  }

  const owners = await User.find(filter).sort({ 'ownerVerification.submittedAt': -1, createdAt: -1 });
  return res.json({
    success: true,
    owners,
  });
});

export const reviewOwnerVerification = asyncHandler(async (req, res) => {
  const { status, notes } = req.body;
  if (!['approved', 'rejected'].includes(status)) {
    return res.status(400).json({
      success: false,
      message: 'Status must be "approved" or "rejected"',
    });
  }

  const owner = await User.findById(req.params.userId);
  if (!owner || owner.role !== 'owner') {
    return res.status(404).json({ success: false, message: 'Property owner not found' });
  }

  owner.ownerVerification.status = status;
  owner.ownerVerification.notes = notes?.trim() || '';
  owner.ownerVerification.reviewedAt = new Date();
  owner.ownerVerification.reviewedBy = req.user._id;

  await owner.save();

  return res.json({
    success: true,
    owner: owner.toSafeJSON(),
  });
});

export const getAdminProperties = asyncHandler(async (req, res) => {
  const { verificationStatus, category, q } = req.query;
  const filter = {};
  if (verificationStatus) filter.verificationStatus = verificationStatus;
  if (category) filter.category = category;
  if (q?.trim()) {
    const regex = new RegExp(q.trim(), 'i');
    filter.$or = [{ title: regex }, { 'address.city': regex }, { 'address.locality': regex }];
  }

  const properties = await Property.find(filter)
    .populate('owner', 'name email phone ownerVerification.status ownerVerification.businessName')
    .sort({ createdAt: -1 });

  return res.json({
    success: true,
    properties,
  });
});

export const reviewPropertyVerification = asyncHandler(async (req, res) => {
  const { verificationStatus, verificationNotes } = req.body;
  if (!['approved', 'rejected'].includes(verificationStatus)) {
    return res.status(400).json({
      success: false,
      message: 'Verification status must be "approved" or "rejected"',
    });
  }

  const property = await Property.findById(req.params.propertyId).populate(
    'owner',
    'name email ownerVerification.status'
  );
  if (!property) {
    return res.status(404).json({ success: false, message: 'Property not found' });
  }

  property.verificationStatus = verificationStatus;
  property.verificationNotes = verificationNotes?.trim() || '';
  property.verifiedBy = req.user._id;
  property.verifiedAt = new Date();

  await property.save();

  return res.json({
    success: true,
    property,
  });
});

export const getAllUsers = asyncHandler(async (req, res) => {
  const { role, q } = req.query;
  const filter = {};
  if (role) filter.role = role;
  if (q?.trim()) {
    const regex = new RegExp(q.trim(), 'i');
    filter.$or = [{ name: regex }, { email: regex }, { phone: regex }];
  }

  const users = await User.find(filter).sort({ createdAt: -1 });
  return res.json({
    success: true,
    users,
  });
});

export const updateUserRole = asyncHandler(async (req, res) => {
  const { role, isActive } = req.body;
  const user = await User.findById(req.params.userId);
  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found' });
  }

  if (String(user._id) === String(req.user._id) && role && role !== 'admin') {
    return res.status(400).json({
      success: false,
      message: 'You cannot demote your own administrator account',
    });
  }

  if (role) {
    if (!['tenant', 'owner', 'admin'].includes(role)) {
      return res.status(400).json({ success: false, message: 'Invalid role' });
    }
    user.role = role;
  }

  if (typeof isActive === 'boolean') {
    if (String(user._id) === String(req.user._id) && !isActive) {
      return res.status(400).json({
        success: false,
        message: 'You cannot deactivate your own administrator account',
      });
    }
    user.isActive = isActive;
  }

  await user.save();

  return res.json({
    success: true,
    user: user.toSafeJSON(),
  });
});

export const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.userId);
  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found' });
  }

  if (String(user._id) === String(req.user._id)) {
    return res.status(400).json({
      success: false,
      message: 'You cannot delete your own administrator account',
    });
  }

  await Promise.all([
    Property.deleteMany({ owner: user._id }),
    Booking.deleteMany({ $or: [{ tenant: user._id }, { owner: user._id }] }),
    Enquiry.deleteMany({ $or: [{ tenant: user._id }, { owner: user._id }] }),
    Message.deleteMany({ $or: [{ sender: user._id }, { recipient: user._id }] }),
    user.deleteOne(),
  ]);

  return res.json({
    success: true,
    message: 'User account and associated records removed',
  });
});

export const getAllBookings = asyncHandler(async (req, res) => {
  const { status } = req.query;
  const filter = status ? { status } : {};

  const bookings = await Booking.find(filter)
    .populate('property', 'title address rentAmount listingType')
    .populate('tenant', 'name email phone')
    .populate('owner', 'name email phone')
    .sort({ createdAt: -1 });

  return res.json({
    success: true,
    bookings,
  });
});
