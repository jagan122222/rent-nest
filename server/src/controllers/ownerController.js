import mongoose from 'mongoose';
import Property from '../models/Property.js';
import Enquiry from '../models/Enquiry.js';
import Booking from '../models/Booking.js';
import asyncHandler from '../utils/asyncHandler.js';

export const getVerificationStatus = asyncHandler(async (req, res) => {
  return res.json({
    success: true,
    ownerVerification: req.user.ownerVerification,
  });
});

export const submitVerification = asyncHandler(async (req, res) => {
  const { idType, idNumber, businessName, address, documentUrl } = req.body;

  if (!idType || !idNumber?.trim()) {
    return res.status(400).json({
      success: false,
      message: 'ID type and ID number are required for owner verification',
    });
  }

  req.user.ownerVerification = {
    status: 'pending',
    idType,
    idNumber: idNumber.trim(),
    businessName: businessName?.trim() || '',
    address: address?.trim() || '',
    documentUrl: documentUrl?.trim() || '',
    submittedAt: new Date(),
    reviewedAt: undefined,
    reviewedBy: undefined,
    notes: '',
  };

  await req.user.save();

  return res.json({
    success: true,
    ownerVerification: req.user.ownerVerification,
    user: req.user.toSafeJSON(),
    message: 'Verification details submitted for administrator review.',
  });
});

export const getOwnerDashboard = asyncHandler(async (req, res) => {
  const ownerId = new mongoose.Types.ObjectId(req.user._id);

  const [propertyStats] = await Property.aggregate([
    { $match: { owner: ownerId } },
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
        availableProperties: {
          $sum: { $cond: [{ $eq: ['$availabilityStatus', 'Available'] }, 1, 0] },
        },
        totalViews: { $sum: '$viewsCount' },
      },
    },
  ]);

  const [enquiryStats] = await Enquiry.aggregate([
    { $match: { owner: ownerId } },
    {
      $group: {
        _id: null,
        totalEnquiries: { $sum: 1 },
        openEnquiries: {
          $sum: { $cond: [{ $eq: ['$status', 'Open'] }, 1, 0] },
        },
        unreadMessages: { $sum: '$unreadCountOwner' },
      },
    },
  ]);

  const [bookingStats] = await Booking.aggregate([
    { $match: { owner: ownerId } },
    {
      $group: {
        _id: null,
        totalBookings: { $sum: 1 },
        pendingBookings: {
          $sum: { $cond: [{ $eq: ['$status', 'Pending'] }, 1, 0] },
        },
        approvedBookings: {
          $sum: { $cond: [{ $eq: ['$status', 'Approved'] }, 1, 0] },
        },
        completedBookings: {
          $sum: { $cond: [{ $eq: ['$status', 'Completed'] }, 1, 0] },
        },
      },
    },
  ]);

  return res.json({
    success: true,
    ownerVerification: req.user.ownerVerification,
    stats: {
      totalProperties: propertyStats?.totalProperties || 0,
      approvedProperties: propertyStats?.approvedProperties || 0,
      pendingProperties: propertyStats?.pendingProperties || 0,
      availableProperties: propertyStats?.availableProperties || 0,
      totalViews: propertyStats?.totalViews || 0,
      totalEnquiries: enquiryStats?.totalEnquiries || 0,
      openEnquiries: enquiryStats?.openEnquiries || 0,
      unreadMessages: enquiryStats?.unreadMessages || 0,
      totalBookings: bookingStats?.totalBookings || 0,
      pendingBookings: bookingStats?.pendingBookings || 0,
      approvedBookings: bookingStats?.approvedBookings || 0,
      completedBookings: bookingStats?.completedBookings || 0,
    },
  });
});
