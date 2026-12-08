import * as authService from '../services/auth.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendResponse } from '../utils/sendResponse.js';

export const register = asyncHandler(async (req, res) => {
  const result = await authService.registerUser(req.body);
  return sendResponse(res, 201, 'User registered successfully', result);
});

export const login = asyncHandler(async (req, res) => {
  const result = await authService.loginUser(req.body);
  return sendResponse(res, 200, 'Login successful', result);
});

export const getProfile = asyncHandler(async (req, res) => {
  return sendResponse(res, 200, 'User profile retrieved successfully', {
    user: req.user.toJSON(),
  });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const updatedUser = await authService.updateUserProfile(
    req.user._id,
    req.body
  );
  return sendResponse(res, 200, 'User profile updated successfully', {
    user: updatedUser,
  });
});
