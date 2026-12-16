import mongoose from 'mongoose';
import { validationResult } from 'express-validator';
import Review from '../models/Review.js';
import Order from '../models/Order.js';
import Booking from '../models/Booking.js';
import Product from '../models/Product.js';
import GardeningService from '../models/GardeningService.js';
import { createNotification } from '../services/notificationService.js';

const computeRatingSummary = async (matchFilter) => {
  const rows = await Review.aggregate([
    { $match: { ...matchFilter, isPublished: true } },
    { $group: { _id: '$rating', count: { $sum: 1 } } },
  ]);

  const distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  let totalReviews = 0;
  let weightedSum = 0;

  for (const row of rows) {
    const star = Number(row._id);
    const count = Number(row.count);
    if (star >= 1 && star <= 5) {
      distribution[star] = count;
      totalReviews += count;
      weightedSum += star * count;
    }
  }

  const averageRating =
    totalReviews > 0 ? Number((weightedSum / totalReviews).toFixed(1)) : 0;

  return {
    averageRating,
    totalReviews,
    distribution,
  };
};

// ========================
// Public Review APIs
// ========================

/**
 * GET /api/reviews/products/:productId
 */
export const getProductReviews = async (req, res, next) => {
  try {
    const { productId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({
        status: 'error',
        message: 'Invalid product ID format.',
      });
    }

    const [reviews, summary] = await Promise.all([
      Review.find({
        reviewType: 'product',
        product: productId,
        isPublished: true,
      })
        .populate('customer', 'name')
        .sort({ createdAt: -1 }),
      computeRatingSummary({
        reviewType: 'product',
        product: new mongoose.Types.ObjectId(productId),
      }),
    ]);

    return res.status(200).json({
      status: 'success',
      reviews,
      summary,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/reviews/services/:serviceId
 */
export const getServiceReviews = async (req, res, next) => {
  try {
    const { serviceId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(serviceId)) {
      return res.status(400).json({
        status: 'error',
        message: 'Invalid service ID format.',
      });
    }

    const [reviews, summary] = await Promise.all([
      Review.find({
        reviewType: 'service',
        gardeningService: serviceId,
        isPublished: true,
      })
        .populate('customer', 'name')
        .sort({ createdAt: -1 }),
      computeRatingSummary({
        reviewType: 'service',
        gardeningService: new mongoose.Types.ObjectId(serviceId),
      }),
    ]);

    return res.status(200).json({
      status: 'success',
      reviews,
      summary,
    });
  } catch (error) {
    next(error);
  }
};

// ========================
// Customer Eligibility & Review APIs
// ========================

/**
 * GET /api/reviews/eligibility?type=product|service&targetId=...
 */
export const checkReviewEligibility = async (req, res, next) => {
  try {
    const { type, targetId } = req.query;
    if (!['product', 'service'].includes(type)) {
      return res.status(400).json({
        status: 'error',
        message: 'Type must be product or service.',
      });
    }

    if (!targetId || !mongoose.Types.ObjectId.isValid(String(targetId))) {
      return res.status(400).json({
        status: 'error',
        message: 'Valid targetId is required.',
      });
    }

    if (type === 'product') {
      const deliveredOrders = await Order.find({
        customer: req.user._id,
        items: {
          $elemMatch: {
            product: targetId,
            itemStatus: 'Delivered',
          },
        },
      }).select('_id');

      if (deliveredOrders.length === 0) {
        return res.status(200).json({
          status: 'success',
          eligible: false,
        });
      }

      const existingReviews = await Review.find({
        customer: req.user._id,
        reviewType: 'product',
        product: targetId,
      }).select('order');

      const reviewedOrderIds = new Set(
        existingReviews.map((r) => r.order?.toString())
      );
      const unreviewedOrder = deliveredOrders.find(
        (o) => !reviewedOrderIds.has(o._id.toString())
      );

      return res.status(200).json({
        status: 'success',
        eligible: Boolean(unreviewedOrder),
        eligibleOrderId: unreviewedOrder?._id || null,
      });
    }

    const completedBookings = await Booking.find({
      customer: req.user._id,
      service: targetId,
      bookingStatus: 'Completed',
    }).select('_id');

    if (completedBookings.length === 0) {
      return res.status(200).json({
        status: 'success',
        eligible: false,
      });
    }

    const existingBookingReviews = await Review.find({
      customer: req.user._id,
      reviewType: 'service',
      gardeningService: targetId,
    }).select('booking');

    const reviewedBookingIds = new Set(
      existingBookingReviews.map((r) => r.booking?.toString())
    );
    const unreviewedBooking = completedBookings.find(
      (b) => !reviewedBookingIds.has(b._id.toString())
    );

    return res.status(200).json({
      status: 'success',
      eligible: Boolean(unreviewedBooking),
      eligibleBookingId: unreviewedBooking?._id || null,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/reviews/products
 */
export const createProductReview = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        status: 'error',
        message: errors.array()[0].msg,
      });
    }

    const { productId, orderId, rating, title, comment } = req.body;

    if (!productId || !mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({
        status: 'error',
        message: 'Valid productId is required.',
      });
    }

    let qualifyingOrder = null;

    if (orderId) {
      if (!mongoose.Types.ObjectId.isValid(orderId)) {
        return res.status(400).json({
          status: 'error',
          message: 'Invalid orderId format.',
        });
      }

      qualifyingOrder = await Order.findOne({
        _id: orderId,
        customer: req.user._id,
      });

      if (!qualifyingOrder) {
        return res.status(403).json({
          status: 'error',
          message: 'You can only review products from your own orders.',
        });
      }

      const matchingItem = qualifyingOrder.items.find(
        (item) => item.product.toString() === productId
      );

      if (!matchingItem) {
        return res.status(400).json({
          status: 'error',
          message: 'This order does not contain the specified product.',
        });
      }

      if (matchingItem.itemStatus !== 'Delivered') {
        return res.status(400).json({
          status: 'error',
          message: 'You can only review a product after it has been delivered.',
        });
      }
    } else {
      const deliveredOrders = await Order.find({
        customer: req.user._id,
        items: {
          $elemMatch: {
            product: productId,
            itemStatus: 'Delivered',
          },
        },
      }).sort({ createdAt: -1 });

      if (deliveredOrders.length === 0) {
        return res.status(403).json({
          status: 'error',
          message:
            'Only customers with a delivered purchase of this product can submit a review.',
        });
      }

      const existing = await Review.find({
        customer: req.user._id,
        reviewType: 'product',
        product: productId,
      }).select('order');

      const reviewedIds = new Set(existing.map((r) => r.order?.toString()));
      qualifyingOrder = deliveredOrders.find(
        (o) => !reviewedIds.has(o._id.toString())
      );

      if (!qualifyingOrder) {
        return res.status(409).json({
          status: 'error',
          message: 'You have already reviewed this product for your delivered order(s).',
        });
      }
    }

    const duplicate = await Review.findOne({
      customer: req.user._id,
      reviewType: 'product',
      product: productId,
      order: qualifyingOrder._id,
    });

    if (duplicate) {
      return res.status(409).json({
        status: 'error',
        message: 'You have already reviewed this product for this order.',
      });
    }

    const review = await Review.create({
      customer: req.user._id,
      reviewType: 'product',
      product: productId,
      order: qualifyingOrder._id,
      rating: Number(rating),
      title: title.trim(),
      comment: comment.trim(),
      isVerifiedPurchase: true,
      isPublished: true,
    });

    const productDoc = await Product.findById(productId).select('name vendor');
    if (productDoc?.vendor) {
      await createNotification({
        recipient: productDoc.vendor,
        type: 'review_submitted',
        title: 'New Product Review',
        message: `A customer rated "${productDoc.name}" ${rating}/5 stars.`,
        relatedEntityType: 'review',
        relatedEntityId: review._id,
        dedupeKey: `review_submitted:${review._id}`,
      });
    }

    const populated = await Review.findById(review._id).populate(
      'customer',
      'name'
    );

    return res.status(201).json({
      status: 'success',
      message: 'Review submitted successfully.',
      review: populated,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        status: 'error',
        message: 'You have already reviewed this product for this order.',
      });
    }
    next(error);
  }
};

/**
 * POST /api/reviews/services
 */
export const createServiceReview = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        status: 'error',
        message: errors.array()[0].msg,
      });
    }

    const { serviceId, bookingId, rating, title, comment } = req.body;

    if (!serviceId || !mongoose.Types.ObjectId.isValid(serviceId)) {
      return res.status(400).json({
        status: 'error',
        message: 'Valid serviceId is required.',
      });
    }

    let qualifyingBooking = null;

    if (bookingId) {
      if (!mongoose.Types.ObjectId.isValid(bookingId)) {
        return res.status(400).json({
          status: 'error',
          message: 'Invalid bookingId format.',
        });
      }

      qualifyingBooking = await Booking.findOne({
        _id: bookingId,
        customer: req.user._id,
      });

      if (!qualifyingBooking) {
        return res.status(403).json({
          status: 'error',
          message: 'You can only review your own gardening bookings.',
        });
      }

      if (qualifyingBooking.service.toString() !== serviceId) {
        return res.status(400).json({
          status: 'error',
          message: 'This booking does not match the selected service.',
        });
      }

      if (qualifyingBooking.bookingStatus !== 'Completed') {
        return res.status(400).json({
          status: 'error',
          message: 'You can only review a gardening service after completion.',
        });
      }
    } else {
      const completedBookings = await Booking.find({
        customer: req.user._id,
        service: serviceId,
        bookingStatus: 'Completed',
      }).sort({ createdAt: -1 });

      if (completedBookings.length === 0) {
        return res.status(403).json({
          status: 'error',
          message:
            'Only customers with a completed booking for this service can submit a review.',
        });
      }

      const existing = await Review.find({
        customer: req.user._id,
        reviewType: 'service',
        gardeningService: serviceId,
      }).select('booking');

      const reviewedIds = new Set(existing.map((r) => r.booking?.toString()));
      qualifyingBooking = completedBookings.find(
        (b) => !reviewedIds.has(b._id.toString())
      );

      if (!qualifyingBooking) {
        return res.status(409).json({
          status: 'error',
          message: 'You have already reviewed your completed booking(s) for this service.',
        });
      }
    }

    const duplicate = await Review.findOne({
      customer: req.user._id,
      reviewType: 'service',
      booking: qualifyingBooking._id,
    });

    if (duplicate) {
      return res.status(409).json({
        status: 'error',
        message: 'You have already reviewed this booking.',
      });
    }

    const review = await Review.create({
      customer: req.user._id,
      reviewType: 'service',
      gardeningService: serviceId,
      booking: qualifyingBooking._id,
      rating: Number(rating),
      title: title.trim(),
      comment: comment.trim(),
      isVerifiedPurchase: true,
      isPublished: true,
    });

    const serviceDoc = await GardeningService.findById(serviceId).select(
      'name gardener'
    );
    if (serviceDoc?.gardener) {
      await createNotification({
        recipient: serviceDoc.gardener,
        type: 'review_submitted',
        title: 'New Service Review',
        message: `A customer rated your "${serviceDoc.name}" service ${rating}/5 stars.`,
        relatedEntityType: 'review',
        relatedEntityId: review._id,
        dedupeKey: `review_submitted:${review._id}`,
      });
    }

    const populated = await Review.findById(review._id).populate(
      'customer',
      'name'
    );

    return res.status(201).json({
      status: 'success',
      message: 'Service review submitted successfully.',
      review: populated,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        status: 'error',
        message: 'You have already reviewed this booking.',
      });
    }
    next(error);
  }
};

/**
 * GET /api/reviews/my-reviews
 */
export const getMyReviews = async (req, res, next) => {
  try {
    const reviews = await Review.find({ customer: req.user._id })
      .populate('product', 'name category')
      .populate('gardeningService', 'name category')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      status: 'success',
      reviews,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/reviews/:id
 */
export const updateMyReview = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        status: 'error',
        message: 'Invalid review ID format.',
      });
    }

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        status: 'error',
        message: errors.array()[0].msg,
      });
    }

    const review = await Review.findById(id);
    if (!review) {
      return res.status(404).json({
        status: 'error',
        message: 'Review not found.',
      });
    }

    if (!review.customer.equals(req.user._id)) {
      return res.status(403).json({
        status: 'error',
        message: 'You can only edit your own reviews.',
      });
    }

    const { rating, title, comment } = req.body;
    if (rating !== undefined) review.rating = Number(rating);
    if (title !== undefined) review.title = title.trim();
    if (comment !== undefined) review.comment = comment.trim();

    await review.save();

    return res.status(200).json({
      status: 'success',
      message: 'Review updated successfully.',
      review,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/reviews/:id
 */
export const deleteMyReview = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        status: 'error',
        message: 'Invalid review ID format.',
      });
    }

    const review = await Review.findById(id);
    if (!review) {
      return res.status(404).json({
        status: 'error',
        message: 'Review not found.',
      });
    }

    if (!review.customer.equals(req.user._id)) {
      return res.status(403).json({
        status: 'error',
        message: 'You can only delete your own reviews.',
      });
    }

    await review.deleteOne();

    return res.status(200).json({
      status: 'success',
      message: 'Review deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

// ========================
// Admin Moderation APIs
// ========================

/**
 * GET /api/reviews/admin
 */
export const getAdminReviews = async (req, res, next) => {
  try {
    const { type, status } = req.query;
    const filter = {};
    if (type === 'product' || type === 'service') {
      filter.reviewType = type;
    }
    if (status === 'published') {
      filter.isPublished = true;
    } else if (status === 'unpublished') {
      filter.isPublished = false;
    }

    const reviews = await Review.find(filter)
      .populate('customer', 'name email')
      .populate('product', 'name')
      .populate('gardeningService', 'name')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      status: 'success',
      reviews,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/reviews/admin/:id/moderation
 */
export const moderateReview = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        status: 'error',
        message: 'Invalid review ID format.',
      });
    }

    const { isPublished, moderationNote = '' } = req.body;
    if (typeof isPublished !== 'boolean') {
      return res.status(400).json({
        status: 'error',
        message: 'isPublished boolean is required.',
      });
    }

    const review = await Review.findById(id);
    if (!review) {
      return res.status(404).json({
        status: 'error',
        message: 'Review not found.',
      });
    }

    review.isPublished = isPublished;
    review.moderationNote = String(moderationNote).trim();
    await review.save();

    if (!isPublished) {
      await createNotification({
        recipient: review.customer,
        type: 'review_moderated',
        title: 'Review Unpublished by Moderator',
        message: `Your review "${review.title}" was unpublished by an administrator.${
          review.moderationNote ? ` Note: ${review.moderationNote}` : ''
        }`,
        relatedEntityType: 'review',
        relatedEntityId: review._id,
        dedupeKey: `review_moderated:${review._id}:unpublished`,
      });
    }

    return res.status(200).json({
      status: 'success',
      message: isPublished ? 'Review published.' : 'Review unpublished.',
      review,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/reviews/admin/:id
 */
export const adminDeleteReview = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        status: 'error',
        message: 'Invalid review ID format.',
      });
    }

    const review = await Review.findByIdAndDelete(id);
    if (!review) {
      return res.status(404).json({
        status: 'error',
        message: 'Review not found.',
      });
    }

    return res.status(200).json({
      status: 'success',
      message: 'Review removed by administrator.',
    });
  } catch (error) {
    next(error);
  }
};
