import Enquiry from '../models/Enquiry.js';
import Message from '../models/Message.js';
import Property from '../models/Property.js';
import asyncHandler from '../utils/asyncHandler.js';

export const createEnquiry = asyncHandler(async (req, res) => {
  const { propertyId, subject, initialMessage } = req.body;

  if (!propertyId || !initialMessage?.trim()) {
    return res.status(400).json({
      success: false,
      message: 'Property ID and enquiry message are required',
    });
  }

  const property = await Property.findById(propertyId).populate('owner');
  if (!property) {
    return res.status(404).json({ success: false, message: 'Property not found' });
  }

  if (String(property.owner._id) === String(req.user._id)) {
    return res.status(400).json({
      success: false,
      message: 'You cannot submit an enquiry on your own property',
    });
  }

  const trimmedMsg = initialMessage.trim();
  const enquiry = await Enquiry.create({
    property: property._id,
    tenant: req.user._id,
    owner: property.owner._id,
    subject: subject?.trim() || `Enquiry for ${property.title}`,
    initialMessage: trimmedMsg,
    status: 'Open',
    lastMessage: trimmedMsg,
    lastMessageAt: new Date(),
    unreadCountOwner: 1,
    unreadCountTenant: 0,
  });

  const message = await Message.create({
    enquiry: enquiry._id,
    sender: req.user._id,
    recipient: property.owner._id,
    content: trimmedMsg,
    status: 'sent',
  });

  const populatedEnquiry = await Enquiry.findById(enquiry._id)
    .populate('property', 'title images address rentAmount listingType availabilityStatus')
    .populate('tenant', 'name email phone')
    .populate('owner', 'name email phone');

  const populatedMessage = await Message.findById(message._id)
    .populate('sender', 'name role')
    .populate('recipient', 'name role');

  const io = req.app.get('io');
  if (io) {
    io.to(`user:${property.owner._id}`).emit('enquiry:new', {
      enquiry: populatedEnquiry,
      message: populatedMessage,
    });
    io.to(`user:${property.owner._id}`).emit('unread:update');
  }

  return res.status(201).json({
    success: true,
    enquiry: populatedEnquiry,
    message: populatedMessage,
  });
});

export const getMyEnquiries = asyncHandler(async (req, res) => {
  const filter =
    req.user.role === 'owner'
      ? { owner: req.user._id }
      : req.user.role === 'admin'
        ? {}
        : { tenant: req.user._id };

  const enquiries = await Enquiry.find(filter)
    .populate('property', 'title images address rentAmount listingType category availabilityStatus')
    .populate('tenant', 'name email phone')
    .populate('owner', 'name email phone ownerVerification.businessName')
    .sort({ lastMessageAt: -1, createdAt: -1 });

  return res.json({
    success: true,
    enquiries,
  });
});

export const getEnquiryById = asyncHandler(async (req, res) => {
  const enquiry = await Enquiry.findById(req.params.id)
    .populate('property', 'title images address rentAmount listingType category availabilityStatus')
    .populate('tenant', 'name email phone')
    .populate('owner', 'name email phone ownerVerification.businessName');

  if (!enquiry) {
    return res.status(404).json({ success: false, message: 'Enquiry not found' });
  }

  const uid = String(req.user._id);
  const isParticipant =
    String(enquiry.tenant._id) === uid ||
    String(enquiry.owner._id) === uid ||
    req.user.role === 'admin';

  if (!isParticipant) {
    return res.status(403).json({ success: false, message: 'Not authorized to view this enquiry' });
  }

  return res.json({
    success: true,
    enquiry,
  });
});

export const updateEnquiryStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const enquiry = await Enquiry.findById(req.params.id);

  if (!enquiry) {
    return res.status(404).json({ success: false, message: 'Enquiry not found' });
  }

  const isOwner = String(enquiry.owner) === String(req.user._id);
  if (!isOwner && req.user.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Only property owner or admin can update status' });
  }

  if (!['Open', 'In Progress', 'Closed'].includes(status)) {
    return res.status(400).json({ success: false, message: 'Invalid enquiry status' });
  }

  enquiry.status = status;
  await enquiry.save();

  const io = req.app.get('io');
  if (io) {
    io.to(`enquiry:${enquiry._id}`).emit('enquiry:status', {
      enquiryId: String(enquiry._id),
      status: enquiry.status,
    });
  }

  return res.json({
    success: true,
    enquiry,
  });
});
