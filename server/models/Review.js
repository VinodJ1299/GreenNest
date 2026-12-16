import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema(
  {
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    reviewType: {
      type: String,
      required: true,
      enum: ['product', 'service'],
    },
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      default: null,
    },
    gardeningService: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'GardeningService',
      default: null,
    },
    order: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Order',
      default: null,
    },
    booking: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Booking',
      default: null,
    },
    rating: {
      type: Number,
      required: [true, 'Rating is required'],
      min: [1, 'Rating must be between 1 and 5'],
      max: [5, 'Rating must be between 1 and 5'],
      validate: {
        validator: Number.isInteger,
        message: 'Rating must be a whole number between 1 and 5',
      },
    },
    title: {
      type: String,
      required: [true, 'Review title is required'],
      trim: true,
      minlength: [2, 'Title must be at least 2 characters'],
      maxlength: [120, 'Title cannot exceed 120 characters'],
    },
    comment: {
      type: String,
      required: [true, 'Review comment is required'],
      trim: true,
      minlength: [5, 'Comment must be at least 5 characters'],
      maxlength: [1000, 'Comment cannot exceed 1000 characters'],
    },
    isVerifiedPurchase: {
      type: Boolean,
      default: true,
    },
    isPublished: {
      type: Boolean,
      default: true,
    },
    moderationNote: {
      type: String,
      trim: true,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

// Ensure review targets either a product+order OR a gardeningService+booking, never both
reviewSchema.pre('validate', function () {
  if (this.reviewType === 'product') {
    if (!this.product || !this.order) {
      this.invalidate(
        'product',
        'Product reviews require both a product and a qualifying order.'
      );
    }
    if (this.gardeningService || this.booking) {
      this.invalidate(
        'gardeningService',
        'Product reviews cannot reference a gardening service or booking.'
      );
    }
  } else if (this.reviewType === 'service') {
    if (!this.gardeningService || !this.booking) {
      this.invalidate(
        'gardeningService',
        'Service reviews require both a gardening service and a completed booking.'
      );
    }
    if (this.product || this.order) {
      this.invalidate(
        'product',
        'Service reviews cannot reference a product or order.'
      );
    }
  }
});

reviewSchema.index({ product: 1, isPublished: 1, createdAt: -1 });
reviewSchema.index({ gardeningService: 1, isPublished: 1, createdAt: -1 });
reviewSchema.index({ customer: 1, createdAt: -1 });

reviewSchema.index(
  { customer: 1, product: 1, order: 1 },
  {
    unique: true,
    partialFilterExpression: { reviewType: 'product' },
  }
);

reviewSchema.index(
  { customer: 1, booking: 1 },
  {
    unique: true,
    partialFilterExpression: { reviewType: 'service' },
  }
);

const Review = mongoose.model('Review', reviewSchema);

export default Review;
