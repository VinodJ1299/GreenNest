import mongoose from 'mongoose';

/**
 * Connects to MongoDB using Mongoose and reports the connection status.
 * Uses MONGODB_URI from environment variables.
 */
const connectDB = async () => {
  const mongoURI = process.env.MONGODB_URI;

  if (!mongoURI) {
    console.warn('MongoDB warning: MONGODB_URI is not set in environment variables. Skipping database connection.');
    return { connected: false, status: 'not_configured' };
  }

  try {
    const conn = await mongoose.connect(mongoURI);
    console.log(`MongoDB connected: ${conn.connection.host}`);
    return { connected: true, status: 'connected', host: conn.connection.host };
  } catch (error) {
    console.error(`MongoDB connection error: ${error.message}`);
    console.warn('Server will continue running without an active database connection.');
    return { connected: false, status: 'error', error: error.message };
  }
};

export default connectDB;
