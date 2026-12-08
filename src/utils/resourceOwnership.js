import mongoose from 'mongoose';
import { ApiError } from './ApiError.js';

/**
 * Finds a resource by ID and verifies that it belongs to the authenticated user.
 * @param {import('mongoose').Model} Model - Mongoose model
 * @param {string} resourceId - Target document ID
 * @param {string} userId - Authenticated user ID
 * @param {string} resourceName - Human-readable resource name (e.g., "Task", "Note")
 * @returns {Promise<import('mongoose').Document>}
 */
export const findOwnedResource = async (
  Model,
  resourceId,
  userId,
  resourceName
) => {
  if (!mongoose.isValidObjectId(resourceId)) {
    throw new ApiError(400, `Invalid ${resourceName.toLowerCase()} ID format`);
  }

  const doc = await Model.findById(resourceId);
  if (!doc) {
    throw new ApiError(404, `${resourceName} not found`);
  }

  if (doc.user.toString() !== userId.toString()) {
    throw new ApiError(
      403,
      `Forbidden: you do not have permission to access this ${resourceName.toLowerCase()}`
    );
  }

  return doc;
};
