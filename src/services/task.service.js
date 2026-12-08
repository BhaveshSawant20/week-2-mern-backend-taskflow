import { Task } from '../models/Task.js';
import { buildPaginationMeta } from '../utils/pagination.js';
import { findOwnedResource } from '../utils/resourceOwnership.js';

/**
 * Creates a task scoped to the authenticated user.
 */
export const createTask = async (userId, taskData) => {
  const task = await Task.create({
    ...taskData,
    user: userId,
  });
  return task.toJSON();
};

/**
 * Retrieves paginated tasks belonging to the authenticated user with optional filtering.
 */
export const getUserTasks = async (userId, queryParams) => {
  const {
    status,
    priority,
    page = 1,
    limit = 10,
    sortBy = 'createdAt',
    sortOrder = 'desc',
  } = queryParams;

  const filter = { user: userId };
  if (status) filter.status = status;
  if (priority) filter.priority = priority;

  const skip = (page - 1) * limit;
  const sortDirection = sortOrder === 'asc' ? 1 : -1;

  const [tasks, total] = await Promise.all([
    Task.find(filter)
      .sort({ [sortBy]: sortDirection })
      .skip(skip)
      .limit(limit),
    Task.countDocuments(filter),
  ]);

  return {
    tasks: tasks.map((task) => task.toJSON()),
    pagination: buildPaginationMeta(total, page, limit),
  };
};

/**
 * Retrieves a single task after verifying ownership.
 */
export const getTaskById = async (userId, taskId) => {
  const task = await findOwnedResource(Task, taskId, userId, 'Task');
  return task.toJSON();
};

/**
 * Updates an existing task belonging to the authenticated user.
 */
export const updateTask = async (userId, taskId, updates) => {
  await findOwnedResource(Task, taskId, userId, 'Task');

  const updatedTask = await Task.findOneAndUpdate(
    { _id: taskId, user: userId },
    { $set: updates },
    { new: true, runValidators: true }
  );

  return updatedTask.toJSON();
};

/**
 * Updates only the status of a task belonging to the authenticated user.
 */
export const updateTaskStatus = async (userId, taskId, status) => {
  await findOwnedResource(Task, taskId, userId, 'Task');

  const updatedTask = await Task.findOneAndUpdate(
    { _id: taskId, user: userId },
    { $set: { status } },
    { new: true, runValidators: true }
  );

  return updatedTask.toJSON();
};

/**
 * Deletes a task after verifying ownership.
 */
export const deleteTask = async (userId, taskId) => {
  await findOwnedResource(Task, taskId, userId, 'Task');
  await Task.findOneAndDelete({ _id: taskId, user: userId });
};
