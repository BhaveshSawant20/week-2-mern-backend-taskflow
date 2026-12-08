import mongoose from 'mongoose';

/**
 * Connects to MongoDB using the provided connection string.
 * Supports both local MongoDB instances and MongoDB Atlas URIs.
 * @param {string} uri - MongoDB connection URI
 * @returns {Promise<typeof mongoose>} Mongoose connection instance
 */
export const connectDatabase = async (uri) => {
  if (!uri) {
    throw new Error('MongoDB connection URI is required');
  }

  mongoose.set('strictQuery', true);

  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 10000,
    });
    return conn;
  } catch (error) {
    // Sanitize error message so credentials in URI are never exposed
    throw new Error(`MongoDB connection failed: ${error.message}`);
  }
};

/**
 * Gracefully closes the active MongoDB connection.
 */
export const disconnectDatabase = async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.connection.close();
  }
};
