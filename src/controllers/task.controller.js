import * as taskService from '../services/task.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendResponse } from '../utils/sendResponse.js';

export const createTask = asyncHandler(async (req, res) => {
  const task = await taskService.createTask(req.user._id, req.body);
  return sendResponse(res, 201, 'Task created successfully', { task });
});

export const getTasks = asyncHandler(async (req, res) => {
  const result = await taskService.getUserTasks(req.user._id, req.query);
  return sendResponse(res, 200, 'Tasks retrieved successfully', result);
});

export const getTaskById = asyncHandler(async (req, res) => {
  const task = await taskService.getTaskById(req.user._id, req.params.id);
  return sendResponse(res, 200, 'Task retrieved successfully', { task });
});

export const updateTask = asyncHandler(async (req, res) => {
  const task = await taskService.updateTask(
    req.user._id,
    req.params.id,
    req.body
  );
  return sendResponse(res, 200, 'Task updated successfully', { task });
});

export const updateTaskStatus = asyncHandler(async (req, res) => {
  const task = await taskService.updateTaskStatus(
    req.user._id,
    req.params.id,
    req.body.status
  );
  return sendResponse(res, 200, 'Task status updated successfully', { task });
});

export const deleteTask = asyncHandler(async (req, res) => {
  await taskService.deleteTask(req.user._id, req.params.id);
  return sendResponse(res, 200, 'Task deleted successfully', null);
});
