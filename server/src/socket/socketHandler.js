import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Enquiry from '../models/Enquiry.js';
import Message from '../models/Message.js';

export const initSocket = (io) => {
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) {
        return next(new Error('Authentication token missing'));
      }
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'dev_rentnest_secret');
      const user = await User.findById(decoded.id);
      if (!user || !user.isActive) {
        return next(new Error('User not found or inactive'));
      }
      socket.user = user;
      return next();
    } catch {
      return next(new Error('Invalid authentication token'));
    }
  });

  io.on('connection', (socket) => {
    const uid = String(socket.user._id);
    socket.join(`user:${uid}`);

    socket.on('enquiry:join', async ({ enquiryId }) => {
      if (!enquiryId) return;
      try {
        const enquiry = await Enquiry.findById(enquiryId);
        if (!enquiry) return;
        const isParticipant =
          String(enquiry.tenant) === uid ||
          String(enquiry.owner) === uid ||
          socket.user.role === 'admin';
        if (!isParticipant) return;
        socket.join(`enquiry:${enquiryId}`);
      } catch {
        // Ignore malformed enquiryId
      }
    });

    socket.on('enquiry:leave', ({ enquiryId }) => {
      if (enquiryId) {
        socket.leave(`enquiry:${enquiryId}`);
      }
    });

    socket.on('typing:start', ({ enquiryId }) => {
      if (!enquiryId) return;
      socket.to(`enquiry:${enquiryId}`).emit('typing:update', {
        enquiryId,
        userId: uid,
        userName: socket.user.name,
        isTyping: true,
      });
    });

    socket.on('typing:stop', ({ enquiryId }) => {
      if (!enquiryId) return;
      socket.to(`enquiry:${enquiryId}`).emit('typing:update', {
        enquiryId,
        userId: uid,
        userName: socket.user.name,
        isTyping: false,
      });
    });

    socket.on('message:send', async ({ enquiryId, content }, callback) => {
      try {
        if (!enquiryId || !content?.trim()) {
          if (callback) callback({ success: false, message: 'Message cannot be empty' });
          return;
        }

        const enquiry = await Enquiry.findById(enquiryId);
        if (!enquiry) {
          if (callback) callback({ success: false, message: 'Enquiry not found' });
          return;
        }

        const isTenant = String(enquiry.tenant) === uid;
        const isOwner = String(enquiry.owner) === uid;
        if (!isTenant && !isOwner) {
          if (callback) callback({ success: false, message: 'Unauthorized' });
          return;
        }

        const recipientId = isTenant ? enquiry.owner : enquiry.tenant;
        const trimmed = content.trim();

        const recipientRoom = io.sockets.adapter.rooms.get(`user:${String(recipientId)}`);
        const initialStatus = recipientRoom && recipientRoom.size > 0 ? 'delivered' : 'sent';

        const message = await Message.create({
          enquiry: enquiry._id,
          sender: socket.user._id,
          recipient: recipientId,
          content: trimmed,
          status: initialStatus,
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

        io.to(`enquiry:${enquiryId}`).emit('message:new', {
          enquiryId,
          message: populatedMessage,
        });

        io.to(`user:${String(recipientId)}`).emit('unread:update', {
          enquiryId,
          lastMessage: trimmed,
          lastMessageAt: message.createdAt,
        });

        io.to(`user:${uid}`).emit('unread:update', {
          enquiryId,
          lastMessage: trimmed,
          lastMessageAt: message.createdAt,
        });

        if (callback) callback({ success: true, message: populatedMessage });
      } catch (err) {
        if (callback) callback({ success: false, message: err.message });
      }
    });

    socket.on('messages:markRead', async ({ enquiryId }) => {
      if (!enquiryId) return;
      try {
        const enquiry = await Enquiry.findById(enquiryId);
        if (!enquiry) return;

        const isTenant = String(enquiry.tenant) === uid;
        const isOwner = String(enquiry.owner) === uid;
        if (!isTenant && !isOwner) return;

        const now = new Date();
        const result = await Message.updateMany(
          {
            enquiry: enquiry._id,
            recipient: socket.user._id,
            status: { $ne: 'read' },
          },
          {
            $set: { status: 'read', readAt: now },
          }
        );

        let updatedEnquiry = false;
        if (isTenant && enquiry.unreadCountTenant > 0) {
          enquiry.unreadCountTenant = 0;
          updatedEnquiry = true;
        } else if (isOwner && enquiry.unreadCountOwner > 0) {
          enquiry.unreadCountOwner = 0;
          updatedEnquiry = true;
        }
        if (updatedEnquiry) {
          await enquiry.save();
        }

        if (result.modifiedCount > 0 || updatedEnquiry) {
          io.to(`enquiry:${enquiryId}`).emit('messages:read', {
            enquiryId,
            readBy: uid,
            readAt: now.toISOString(),
          });
          io.to(`user:${uid}`).emit('unread:update', { enquiryId });
        }
      } catch {
        // Ignore
      }
    });
  });
};
