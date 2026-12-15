import Enquiry from '../models/Enquiry.js';
import Message from '../models/Message.js';
import asyncHandler from '../utils/asyncHandler.js';

export const getMessagesByEnquiry = asyncHandler(async (req, res) => {
  const { enquiryId } = req.params;
  const enquiry = await Enquiry.findById(enquiryId);
  if (!enquiry) {
    return res.status(404).json({ success: false, message: 'Enquiry not found' });
  }

  const uid = String(req.user._id);
  const isTenant = String(enquiry.tenant) === uid;
  const isOwner = String(enquiry.owner) === uid;

  if (!isTenant && !isOwner && req.user.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Not authorized to access this chat' });
  }

  const now = new Date();
  const markResult = await Message.updateMany(
    {
      enquiry: enquiry._id,
      recipient: req.user._id,
      status: { $ne: 'read' },
    },
    {
      $set: { status: 'read', readAt: now },
    }
  );

  if (isTenant && enquiry.unreadCountTenant > 0) {
    enquiry.unreadCountTenant = 0;
    await enquiry.save();
  } else if (isOwner && enquiry.unreadCountOwner > 0) {
    enquiry.unreadCountOwner = 0;
    await enquiry.save();
  }

  const io = req.app.get('io');
  if (io && markResult.modifiedCount > 0) {
    io.to(`enquiry:${enquiry._id}`).emit('messages:read', {
      enquiryId: String(enquiry._id),
      readBy: uid,
      readAt: now.toISOString(),
    });
    io.to(`user:${uid}`).emit('unread:update');
  }

  const messages = await Message.find({ enquiry: enquiry._id })
    .populate('sender', 'name role')
    .populate('recipient', 'name role')
    .sort({ createdAt: 1 });

  return res.json({
    success: true,
    messages,
  });
});

export const sendMessage = asyncHandler(async (req, res) => {
  const { enquiryId } = req.params;
  const { content } = req.body;

  if (!content?.trim()) {
    return res.status(400).json({ success: false, message: 'Message content cannot be empty' });
  }

  const enquiry = await Enquiry.findById(enquiryId);
  if (!enquiry) {
    return res.status(404).json({ success: false, message: 'Enquiry not found' });
  }

  const uid = String(req.user._id);
  const isTenant = String(enquiry.tenant) === uid;
  const isOwner = String(enquiry.owner) === uid;

  if (!isTenant && !isOwner) {
    return res.status(403).json({ success: false, message: 'Not a participant in this enquiry' });
  }

  const recipientId = isTenant ? enquiry.owner : enquiry.tenant;
  const trimmed = content.trim();

  const message = await Message.create({
    enquiry: enquiry._id,
    sender: req.user._id,
    recipient: recipientId,
    content: trimmed,
    status: 'sent',
  });

  enquiry.lastMessage = trimmed;
  enquiry.lastMessageAt = message.createdAt;
  if (isTenant) {
    enquiry.unreadCountOwner += 1;
  } else {
    enquiry.unreadCountTenant += 1;
    if (enquiry.status === 'Open') {
      enquiry.status = 'In Progress';
    }
  }
  await enquiry.save();

  const populatedMessage = await Message.findById(message._id)
    .populate('sender', 'name role')
    .populate('recipient', 'name role');

  const io = req.app.get('io');
  if (io) {
    io.to(`enquiry:${enquiry._id}`).emit('message:new', {
      enquiryId: String(enquiry._id),
      message: populatedMessage,
    });
    io.to(`user:${String(recipientId)}`).emit('unread:update', {
      enquiryId: String(enquiry._id),
    });
  }

  return res.status(201).json({
    success: true,
    message: populatedMessage,
  });
});

export const getUnreadSummary = asyncHandler(async (req, res) => {
  const uid = String(req.user._id);
  const isOwner = req.user.role === 'owner';

  const enquiries = await Enquiry.find(
    isOwner ? { owner: req.user._id } : { tenant: req.user._id }
  ).select('unreadCountOwner unreadCountTenant');

  const totalUnread = enquiries.reduce((sum, e) => {
    return sum + (isOwner ? e.unreadCountOwner : e.unreadCountTenant);
  }, 0);

  return res.json({
    success: true,
    totalUnread,
    userId: uid,
  });
});
