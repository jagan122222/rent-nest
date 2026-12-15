import User from '../models/User.js';
import asyncHandler from '../utils/asyncHandler.js';
import { signToken } from '../middleware/auth.js';

export const register = asyncHandler(async (req, res) => {
  const { name, email, password, phone, role, ownerVerification } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({
      success: false,
      message: 'Name, email, and password are required',
    });
  }

  const existing = await User.findOne({ email: email.toLowerCase().trim() });
  if (existing) {
    return res.status(409).json({
      success: false,
      message: 'An account with this email already exists',
    });
  }

  const allowedRole = role === 'owner' ? 'owner' : 'tenant';
  const userPayload = {
    name: name.trim(),
    email: email.toLowerCase().trim(),
    password,
    phone: phone?.trim() || '',
    role: allowedRole,
  };

  if (allowedRole === 'owner' && ownerVerification?.idType && ownerVerification?.idNumber) {
    userPayload.ownerVerification = {
      status: 'pending',
      idType: ownerVerification.idType,
      idNumber: ownerVerification.idNumber.trim(),
      businessName: ownerVerification.businessName?.trim() || '',
      address: ownerVerification.address?.trim() || '',
      documentUrl: ownerVerification.documentUrl?.trim() || '',
      submittedAt: new Date(),
    };
  }

  const user = await User.create(userPayload);
  const token = signToken(user._id);

  return res.status(201).json({
    success: true,
    token,
    user: user.toSafeJSON(),
  });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      success: false,
      message: 'Email and password are required',
    });
  }

  const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');
  if (!user) {
    return res.status(401).json({
      success: false,
      message: 'Invalid email or password',
    });
  }

  if (!user.isActive) {
    return res.status(403).json({
      success: false,
      message: 'Your account has been deactivated. Please contact an administrator.',
    });
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    return res.status(401).json({
      success: false,
      message: 'Invalid email or password',
    });
  }

  const token = signToken(user._id);

  return res.json({
    success: true,
    token,
    user: user.toSafeJSON(),
  });
});

export const getMe = asyncHandler(async (req, res) => {
  return res.json({
    success: true,
    user: req.user.toSafeJSON(),
  });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const { name, phone, avatar } = req.body;
  if (name !== undefined) req.user.name = name.trim();
  if (phone !== undefined) req.user.phone = phone.trim();
  if (avatar !== undefined) req.user.avatar = avatar.trim();

  await req.user.save();

  return res.json({
    success: true,
    user: req.user.toSafeJSON(),
  });
});
