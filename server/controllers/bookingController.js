import crypto from 'crypto';
import mongoose from 'mongoose';
import { validationResult } from 'express-validator';
import GardeningService from '../models/GardeningService.js';
import Booking from '../models/Booking.js';
import { createNotification } from '../services/notificationService.js';

const GARDENER_TRANSITIONS = {
  Pending: ['Confirmed', 'Rejected'],
  Confirmed: ['Completed', 'Cancelled'],
  Rejected: [],
  Cancelled: [],
  Completed: [],
};

const generateBookingNumber = () => {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const randomPart = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `GNB-${datePart}-${randomPart}`;
};

const isPastDateOrSlot = (dateStr, timeStr) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    return { invalid: true, message: 'Scheduled date must be YYYY-MM-DD.' };
  }

  const now = new Date();
  const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(
    2,
    '0'
  )}-${String(now.getDate()).padStart(2, '0')}`;

  if (dateStr < todayStr) {
    return { invalid: true, message: 'Cannot book a date in the past.' };
  }

  if (dateStr === todayStr && timeStr) {
    const match = String(timeStr)
      .trim()
      .match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
    if (match) {
      let hours = parseInt(match[1], 10);
      const minutes = parseInt(match[2], 10);
      const period = match[3].toUpperCase();
      if (period === 'PM' && hours !== 12) hours += 12;
      if (period === 'AM' && hours === 12) hours = 0;

      const slotDate = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate(),
        hours,
        minutes,
        0
      );
      if (slotDate <= now) {
        return {
          invalid: true,
          message: 'Cannot book a time slot that has already passed today.',
        };
      }
    }
  }

  return { invalid: false };
};

// ========================
// Customer Booking APIs
// ========================

/**
 * POST /api/bookings
 */
export const createBooking = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        status: 'error',
        message: errors.array()[0].msg,
      });
    }

    const {
      serviceId,
      scheduledDate,
      scheduledTime,
      address,
      city,
      postalCode,
      notes = '',
    } = req.body;

    if (!mongoose.Types.ObjectId.isValid(serviceId)) {
      return res.status(400).json({
        status: 'error',
        message: 'Invalid service ID.',
      });
    }

    const dateCheck = isPastDateOrSlot(scheduledDate, scheduledTime);
    if (dateCheck.invalid) {
      return res.status(400).json({
        status: 'error',
        message: dateCheck.message,
      });
    }

    const service = await GardeningService.findById(serviceId).populate(
      'gardener',
      'name role isApproved isActive gardenerProfile'
    );

    if (!service || !service.isActive) {
      return res.status(404).json({
        status: 'error',
        message: 'Selected gardening service is not available.',
      });
    }

    const gardener = service.gardener;
    if (
      !gardener ||
      gardener.role !== 'gardener' ||
      !gardener.isApproved ||
      !gardener.isActive
    ) {
      return res.status(400).json({
        status: 'error',
        message: 'Assigned gardener is not currently available.',
      });
    }

    if (gardener.gardenerProfile?.isAvailable === false) {
      return res.status(400).json({
        status: 'error',
        message: 'This gardener is currently unavailable for new bookings.',
      });
    }

    const existingConflict = await Booking.findOne({
      gardener: gardener._id,
      scheduledDate: scheduledDate.trim(),
      scheduledTime: scheduledTime.trim(),
      bookingStatus: { $in: ['Pending', 'Confirmed'] },
    });

    if (existingConflict) {
      return res.status(409).json({
        status: 'error',
        message:
          'This time slot is already booked for the gardener. Please choose another date or time.',
      });
    }

    const booking = await Booking.create({
      bookingNumber: generateBookingNumber(),
      customer: req.user._id,
      gardener: gardener._id,
      service: service._id,
      serviceName: service.name,
      price: service.price,
      pricingType: service.pricingType,
      duration: service.duration,
      scheduledDate: scheduledDate.trim(),
      scheduledTime: scheduledTime.trim(),
      address: address.trim(),
      city: city.trim(),
      postalCode: postalCode.trim(),
      notes: String(notes).trim(),
      bookingStatus: 'Pending',
      paymentMethod: 'Cash on Service',
      paymentStatus: 'Pending',
    });

    await createNotification({
      recipient: gardener._id,
      type: 'booking_created',
      title: 'New Gardening Booking Request',
      message: `New ${service.name} request (${booking.bookingNumber}) for ${booking.scheduledDate} at ${booking.scheduledTime}.`,
      relatedEntityType: 'booking',
      relatedEntityId: booking._id,
      dedupeKey: `booking_created:${booking._id}`,
    });

    return res.status(201).json({
      status: 'success',
      message: 'Service booking request submitted.',
      booking,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        status: 'error',
        message:
          'This time slot is already booked for the gardener. Please choose another slot.',
      });
    }
    next(error);
  }
};

/**
 * GET /api/bookings/my-bookings
 */
export const getMyBookings = async (req, res, next) => {
  try {
    const bookings = await Booking.find({ customer: req.user._id })
      .populate('gardener', 'name')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      status: 'success',
      bookings,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/bookings/:id
 */
export const getMyBookingById = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        status: 'error',
        message: 'Invalid booking ID format.',
      });
    }

    const booking = await Booking.findOne({
      _id: id,
      customer: req.user._id,
    }).populate('gardener', 'name');

    if (!booking) {
      return res.status(404).json({
        status: 'error',
        message: 'Booking not found.',
      });
    }

    return res.status(200).json({
      status: 'success',
      booking,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/bookings/:id/cancel
 */
export const cancelMyBooking = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        status: 'error',
        message: 'Invalid booking ID format.',
      });
    }

    const booking = await Booking.findOne({
      _id: id,
      customer: req.user._id,
    }).populate('gardener', 'name');

    if (!booking) {
      return res.status(404).json({
        status: 'error',
        message: 'Booking not found.',
      });
    }

    if (
      booking.bookingStatus !== 'Pending' &&
      booking.bookingStatus !== 'Confirmed'
    ) {
      return res.status(400).json({
        status: 'error',
        message: `Cannot cancel a booking with status "${booking.bookingStatus}".`,
      });
    }

    booking.bookingStatus = 'Cancelled';
    booking.paymentStatus = 'Cancelled';
    await booking.save();

    await createNotification({
      recipient: booking.gardener?._id || booking.gardener,
      type: 'booking_cancelled',
      title: 'Booking Cancelled by Customer',
      message: `Booking ${booking.bookingNumber} (${booking.serviceName}) for ${booking.scheduledDate} was cancelled.`,
      relatedEntityType: 'booking',
      relatedEntityId: booking._id,
      dedupeKey: `booking_cancelled_cust:${booking._id}`,
    });

    return res.status(200).json({
      status: 'success',
      message: 'Booking cancelled successfully.',
      booking,
    });
  } catch (error) {
    next(error);
  }
};

// ========================
// Gardener Booking APIs
// ========================

/**
 * GET /api/gardener/bookings
 */
export const getGardenerBookings = async (req, res, next) => {
  try {
    const bookings = await Booking.find({ gardener: req.user._id })
      .populate('customer', 'name phone')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      status: 'success',
      bookings,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/gardener/bookings/:id/status
 */
export const updateGardenerBookingStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status: nextStatus } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        status: 'error',
        message: 'Invalid booking ID format.',
      });
    }

    if (
      !['Confirmed', 'Rejected', 'Completed', 'Cancelled'].includes(nextStatus)
    ) {
      return res.status(400).json({
        status: 'error',
        message: 'Invalid booking status value.',
      });
    }

    const booking = await Booking.findOne({
      _id: id,
      gardener: req.user._id,
    }).populate('customer', 'name phone');

    if (!booking) {
      return res.status(404).json({
        status: 'error',
        message: 'Booking not found for your gardener account.',
      });
    }

    const allowed = GARDENER_TRANSITIONS[booking.bookingStatus] || [];
    if (!allowed.includes(nextStatus)) {
      return res.status(400).json({
        status: 'error',
        message: `Cannot transition booking from ${booking.bookingStatus} to ${nextStatus}.`,
      });
    }

    booking.bookingStatus = nextStatus;
    if (nextStatus === 'Completed') {
      booking.paymentStatus = 'Paid';
    } else if (nextStatus === 'Rejected' || nextStatus === 'Cancelled') {
      booking.paymentStatus = 'Cancelled';
    }

    await booking.save();

    const bookingTypeMap = {
      Confirmed: 'booking_confirmed',
      Rejected: 'booking_rejected',
      Completed: 'booking_completed',
      Cancelled: 'booking_cancelled',
    };
    const notifType = bookingTypeMap[nextStatus];
    if (notifType) {
      await createNotification({
        recipient: booking.customer?._id || booking.customer,
        type: notifType,
        title: `Booking ${nextStatus}`,
        message: `Your booking ${booking.bookingNumber} (${booking.serviceName}) was marked as ${nextStatus}.`,
        relatedEntityType: 'booking',
        relatedEntityId: booking._id,
        dedupeKey: `${notifType}:${booking._id}`,
      });
    }

    return res.status(200).json({
      status: 'success',
      message: `Booking marked as ${nextStatus}.`,
      booking,
    });
  } catch (error) {
    next(error);
  }
};
