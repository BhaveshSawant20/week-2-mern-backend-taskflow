import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { generateToken } from '../utils/generateToken.js';

/**
 * Registers a new user account, hashes the password via Mongoose pre-save hook,
 * and returns safe user information with a signed JWT.
 */
export const registerUser = async ({ name, email, password }) => {
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new ApiError(409, 'An account with this email already exists');
  }

  const user = await User.create({ name, email, password });
  const token = generateToken(user._id.toString());

  return {
    user: user.toJSON(),
    token,
  };
};

/**
 * Authenticates a user by email and password and issues a JWT.
 */
export const loginUser = async ({ email, password }) => {
  const user = await User.findOne({ email }).select('+password');
  if (!user) {
    throw new ApiError(401, 'Invalid email or password');
  }

  const isPasswordValid = await user.comparePassword(password);
  if (!isPasswordValid) {
    throw new ApiError(401, 'Invalid email or password');
  }

  const token = generateToken(user._id.toString());

  return {
    user: user.toJSON(),
    token,
  };
};

/**
 * Updates permitted profile fields (name, email) for the authenticated user.
 */
export const updateUserProfile = async (userId, updates) => {
  if (updates.email) {
    const emailOwner = await User.findOne({
      email: updates.email,
      _id: { $ne: userId },
    });
    if (emailOwner) {
      throw new ApiError(409, 'This email address is already in use');
    }
  }

  const updatedUser = await User.findByIdAndUpdate(
    userId,
    { $set: updates },
    { new: true, runValidators: true }
  );

  if (!updatedUser) {
    throw new ApiError(404, 'User not found');
  }

  return updatedUser.toJSON();
};
