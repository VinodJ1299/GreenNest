import mongoose from 'mongoose';
import { validationResult } from 'express-validator';
import User from '../models/User.js';
import {
  generateToken,
  setAuthCookie,
  clearAuthCookie,
} from '../utils/tokenUtils.js';

const sanitizeUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone,
  address: user.address || '',
  role: user.role,
  isApproved: user.isApproved,
  isVerified: user.isVerified,
  isActive: user.isActive,
  gardenerProfile: user.role === 'gardener' ? user.gardenerProfile : undefined,
  createdAt: user.createdAt,
});

const ensureDbConnected = (res) => {
  if (mongoose.connection.readyState !== 1) {
    res.status(503).json({
      status: 'error',
      message:
        'Database connection is unavailable. Please configure MONGODB_URI and ensure MongoDB is running.',
    });
    return false;
  }
  return true;
};

/**
 * POST /api/auth/register
 * Registers a new customer account and sets an HTTP-only JWT cookie.
 */
export const registerUser = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        status: 'error',
        message: errors.array()[0].msg,
        errors: errors.array().map((err) => ({
          field: err.path,
          message: err.msg,
        })),
      });
    }

    if (!ensureDbConnected(res)) return;

    const { name, email, phone, password } = req.body;
    const normalizedEmail = email.toLowerCase().trim();

    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(409).json({
        status: 'error',
        message: 'An account with this email already exists.',
      });
    }

    // Public registration always creates a customer account; ignore any privileged fields in req.body
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      phone: phone ? phone.trim() : '',
      password,
      role: 'customer',
      isApproved: true,
    });

    const token = generateToken(user);
    setAuthCookie(res, token);

    return res.status(201).json({
      status: 'success',
      message: 'Registration successful.',
      user: sanitizeUser(user),
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        status: 'error',
        message: 'An account with this email already exists.',
      });
    }
    next(error);
  }
};

/**
 * POST /api/auth/login
 * Authenticates a user by email and password and sets an HTTP-only JWT cookie.
 */
export const loginUser = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        status: 'error',
        message: errors.array()[0].msg,
        errors: errors.array().map((err) => ({
          field: err.path,
          message: err.msg,
        })),
      });
    }

    if (!ensureDbConnected(res)) return;

    const { email, password } = req.body;
    const normalizedEmail = email.toLowerCase().trim();

    const user = await User.findOne({ email: normalizedEmail }).select('+password');

    if (!user || !user.isActive) {
      return res.status(401).json({
        status: 'error',
        message: 'Invalid email or password.',
      });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        status: 'error',
        message: 'Invalid email or password.',
      });
    }

    const token = generateToken(user);
    setAuthCookie(res, token);

    return res.status(200).json({
      status: 'success',
      message: 'Login successful.',
      user: sanitizeUser(user),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/auth/logout
 * Clears the authentication cookie.
 */
export const logoutUser = (_req, res) => {
  clearAuthCookie(res);

  return res.status(200).json({
    status: 'success',
    message: 'Logged out successfully.',
  });
};

/**
 * GET /api/auth/me
 * Returns the currently authenticated user's profile.
 */
export const getCurrentUser = (req, res) => {
  return res.status(200).json({
    status: 'success',
    user: sanitizeUser(req.user),
  });
};

/**
 * PATCH /api/auth/change-password
 * Verifies current password, hashes and saves new password, and rotates auth token cookie.
 */
export const changePassword = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        status: 'error',
        message: errors.array()[0].msg,
      });
    }

    if (!ensureDbConnected(res)) return;

    const { currentPassword, newPassword, confirmPassword } = req.body;

    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        status: 'error',
        message: 'New password and confirmation do not match.',
      });
    }

    if (newPassword === currentPassword) {
      return res.status(400).json({
        status: 'error',
        message: 'New password must be different from your current password.',
      });
    }

    const user = await User.findById(req.user._id).select('+password');
    if (!user || !user.isActive) {
      return res.status(404).json({
        status: 'error',
        message: 'User account not found.',
      });
    }

    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      return res.status(401).json({
        status: 'error',
        message: 'Current password is incorrect.',
      });
    }

    user.password = newPassword;
    await user.save();

    // Rotate JWT cookie after password change
    const newToken = generateToken(user);
    setAuthCookie(res, newToken);

    return res.status(200).json({
      status: 'success',
      message: 'Password updated successfully.',
    });
  } catch (error) {
    next(error);
  }
};
