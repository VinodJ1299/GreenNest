import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import User from '../models/User.js';

/**
 * Verifies the JWT from the HTTP-only cookie and attaches the authenticated user to req.user.
 */
export const authenticateUser = async (req, res, next) => {
  try {
    const token = req.cookies?.token;

    if (!token) {
      return res.status(401).json({
        status: 'error',
        message: 'Authentication required. Please log in.',
      });
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) {
      return res.status(500).json({
        status: 'error',
        message: 'Server authentication configuration error.',
      });
    }

    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({
        status: 'error',
        message: 'Database connection is unavailable.',
      });
    }

    const decoded = jwt.verify(token, secret);
    const user = await User.findById(decoded.id);

    if (!user || !user.isActive) {
      return res.status(401).json({
        status: 'error',
        message: 'Invalid or inactive authentication session.',
      });
    }

    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError' || error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        status: 'error',
        message: 'Invalid or expired authentication token.',
      });
    }
    next(error);
  }
};

/**
 * Restricts route access to users with one of the specified roles.
 */
export const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        status: 'error',
        message: 'Authentication required.',
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        status: 'error',
        message: 'Access forbidden: insufficient permissions.',
      });
    }

    next();
  };
};

/**
 * Ensures the authenticated user is an admin-approved vendor.
 */
export const requireApprovedVendor = (req, res, next) => {
  if (!req.user || req.user.role !== 'vendor') {
    return res.status(403).json({
      status: 'error',
      message: 'Access forbidden: vendor account required.',
    });
  }

  if (!req.user.isApproved) {
    return res.status(403).json({
      status: 'error',
      message: 'Vendor account is pending admin approval.',
    });
  }

  next();
};

/**
 * Ensures the authenticated user is an admin-approved gardener.
 */
export const requireApprovedGardener = (req, res, next) => {
  if (!req.user || req.user.role !== 'gardener') {
    return res.status(403).json({
      status: 'error',
      message: 'Access forbidden: gardener account required.',
    });
  }

  if (!req.user.isApproved) {
    return res.status(403).json({
      status: 'error',
      message: 'Gardener account is pending admin approval.',
    });
  }

  next();
};

/**
 * Convenience middleware for admin-only endpoints.
 */
export const requireAdmin = authorizeRoles('admin');
