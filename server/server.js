import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import dotenv from 'dotenv';
import connectDB from './config/db.js';
import healthRoutes from './routes/healthRoutes.js';
import authRoutes from './routes/authRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';
import productRoutes from './routes/productRoutes.js';
import cartRoutes from './routes/cartRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import vendorOrderRoutes from './routes/vendorOrderRoutes.js';
import serviceRoutes from './routes/serviceRoutes.js';
import gardenerServiceRoutes from './routes/gardenerServiceRoutes.js';
import bookingRoutes from './routes/bookingRoutes.js';
import gardenerBookingRoutes from './routes/gardenerBookingRoutes.js';
import wishlistRoutes from './routes/wishlistRoutes.js';
import addressRoutes from './routes/addressRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import reviewRoutes from './routes/reviewRoutes.js';
import analyticsRoutes from './routes/analyticsRoutes.js';
import { notFound, errorHandler } from './middleware/errorMiddleware.js';

// Load environment variables from .env file
dotenv.config();

// Validate required environment variables at startup
const requiredEnvVars = ['MONGODB_URI', 'JWT_SECRET', 'CLIENT_URL'];
const missingEnvVars = requiredEnvVars.filter(varName => !process.env[varName]);

if (missingEnvVars.length > 0) {
  console.error(`Missing required environment variables: ${missingEnvVars.join(', ')}`);
  console.error('Please check your .env file and ensure all required variables are set.');
  process.exit(1);
}

const app = express();
const PORT = process.env.PORT || 5001;
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173';

// Security: limit request body size to prevent abuse
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

// Core middleware
app.use(cookieParser());
app.use(
  cors({
    origin: CLIENT_URL.replace(/\/+$/, ''),
    credentials: true,
  })
);

// Root route
app.get('/', (req, res) => {
  res.status(200).json({
    status: 'success',
    message: 'Welcome to GreenNest API',
    version: '1.0.0',
    health: '/api/health',
  });
});

// API routes
app.use('/api/health', healthRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/products', productRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/vendor/orders', vendorOrderRoutes);
app.use('/api/services', serviceRoutes);
app.use('/api/gardener/services', gardenerServiceRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/gardener/bookings', gardenerBookingRoutes);
app.use('/api/wishlist', wishlistRoutes);
app.use('/api/addresses', addressRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/analytics', analyticsRoutes);

// Centralized error handling
app.use(notFound);
app.use(errorHandler);

// Start server and initialize MongoDB connection
const startServer = async () => {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`GreenNest API server running on http://localhost:${PORT}`);
  });
};

startServer();