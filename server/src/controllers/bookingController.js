import Booking from '../models/Booking.js';
import Property from '../models/Property.js';
import asyncHandler from '../utils/asyncHandler.js';

export const createBooking = asyncHandler(async (req, res) => {
  const {
    propertyId,
    contactName,
    contactPhone,
    contactEmail,
    visitDate,
    visitTimeSlot,
    preferredMoveInDate,
    notes,
  } = req.body;

  if (!propertyId || !visitDate || !contactPhone) {
    return res.status(400).json({
      success: false,
      message: 'Property, visit date, and contact phone are required',
    });
  }

  const property = await Property.findById(propertyId);
  if (!property) {
    return res.status(404).json({ success: false, message: 'Property not found' });
  }

  if (property.verificationStatus !== 'approved') {
    return res.status(400).json({
      success: false,
      message: 'Cannot schedule a visit for an unverified property',
    });
  }

  if (String(property.owner) === String(req.user._id)) {
    return res.status(400).json({
      success: false,
      message: 'You cannot schedule a visit for your own property',
    });
  }

  const booking = await Booking.create({
    property: property._id,
    tenant: req.user._id,
    owner: property.owner,
    contactName: contactName?.trim() || req.user.name,
    contactPhone: contactPhone.trim(),
    contactEmail: contactEmail?.trim() || req.user.email,
    visitDate: new Date(visitDate),
    visitTimeSlot: visitTimeSlot || '10:00 AM - 12:00 PM',
    preferredMoveInDate: preferredMoveInDate ? new Date(preferredMoveInDate) : undefined,
    notes: notes?.trim() || '',
    status: 'Pending',
  });

  const populated = await Booking.findById(booking._id)
    .populate('property', 'title images address rentAmount listingType availabilityStatus')
    .populate('tenant', 'name email phone')
    .populate('owner', 'name email phone');

  return res.status(201).json({
    success: true,
    booking: populated,
  });
});

export const getMyBookings = asyncHandler(async (req, res) => {
  const { status } = req.query;
  const filter =
    req.user.role === 'owner'
      ? { owner: req.user._id }
      : req.user.role === 'admin'
        ? {}
        : { tenant: req.user._id };

  if (status) {
    filter.status = status;
  }

  const bookings = await Booking.find(filter)
    .populate('property', 'title images address rentAmount listingType availabilityStatus')
    .populate('tenant', 'name email phone')
    .populate('owner', 'name email phone ownerVerification.businessName')
    .sort({ createdAt: -1 });

  return res.json({
    success: true,
    bookings,
  });
});

export const cancelBooking = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.id);
  if (!booking) {
    return res.status(404).json({ success: false, message: 'Booking not found' });
  }

  const isTenant = String(booking.tenant) === String(req.user._id);
  if (!isTenant && req.user.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Not authorized to cancel this booking' });
  }

  if (!['Pending', 'Approved'].includes(booking.status)) {
    return res.status(400).json({
      success: false,
      message: `Cannot cancel a booking with status "${booking.status}"`,
    });
  }

  booking.status = 'Cancelled';
  booking.cancelledBy = req.user._id;
  await booking.save();

  const populated = await Booking.findById(booking._id)
    .populate('property', 'title images address rentAmount listingType availabilityStatus')
    .populate('tenant', 'name email phone')
    .populate('owner', 'name email phone');

  return res.json({
    success: true,
    booking: populated,
  });
});

export const updateBookingStatus = asyncHandler(async (req, res) => {
  const { status, ownerNotes } = req.body;
  const booking = await Booking.findById(req.params.id);
  if (!booking) {
    return res.status(404).json({ success: false, message: 'Booking not found' });
  }

  const isOwner = String(booking.owner) === String(req.user._id);
  if (!isOwner && req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Only the property owner or admin can update booking status',
    });
  }

  if (!['Approved', 'Rejected', 'Completed', 'Pending'].includes(status)) {
    return res.status(400).json({ success: false, message: 'Invalid booking status' });
  }

  booking.status = status;
  if (ownerNotes !== undefined) {
    booking.ownerNotes = ownerNotes.trim();
  }

  await booking.save();

  const populated = await Booking.findById(booking._id)
    .populate('property', 'title images address rentAmount listingType availabilityStatus')
    .populate('tenant', 'name email phone')
    .populate('owner', 'name email phone');

  return res.json({
    success: true,
    booking: populated,
  });
});
