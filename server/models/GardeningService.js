import mongoose from 'mongoose';

const SERVICE_CATEGORIES = [
  'Home Gardening',
  'Lawn Maintenance',
  'Plant Care',
  'Pruning Services',
];

const gardeningServiceSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Service name is required'],
      trim: true,
      minlength: [2, 'Service name must be at least 2 characters'],
      maxlength: [120, 'Service name cannot exceed 120 characters'],
    },
    description: {
      type: String,
      required: [true, 'Service description is required'],
      trim: true,
      minlength: [10, 'Description must be at least 10 characters'],
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
    },
    category: {
      type: String,
      required: [true, 'Service category is required'],
      enum: SERVICE_CATEGORIES,
    },
    price: {
      type: Number,
      required: [true, 'Service price in INR is required'],
      min: [1, 'Price must be at least 1 INR'],
    },
    pricingType: {
      type: String,
      required: true,
      enum: ['hourly', 'fixed'],
      default: 'fixed',
    },
    duration: {
      type: String,
      required: [true, 'Estimated duration is required'],
      trim: true,
    },
    imageUrl: {
      type: String,
      trim: true,
      default: '',
    },
    gardener: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

const GardeningService = mongoose.model(
  'GardeningService',
  gardeningServiceSchema
);

export default GardeningService;
