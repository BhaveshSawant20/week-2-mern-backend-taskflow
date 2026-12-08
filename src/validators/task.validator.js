import { z } from 'zod';
import { TASK_PRIORITIES, TASK_STATUSES } from '../models/Task.js';

const dueDateSchema = z
  .union([z.string(), z.date(), z.null()])
  .optional()
  .refine(
    (val) => {
      if (val === undefined || val === null || val === '') return true;
      const parsed = new Date(val);
      return !Number.isNaN(parsed.getTime());
    },
    { message: 'dueDate must be a valid date string or null' }
  )
  .transform((val) => {
    if (val === undefined) return undefined;
    if (val === null || val === '') return null;
    return new Date(val);
  });

export const createTaskSchema = {
  body: z
    .object({
      title: z
        .string({ required_error: 'Task title is required' })
        .trim()
        .min(1, 'Task title cannot be empty')
        .max(150, 'Task title cannot exceed 150 characters'),
      description: z
        .string()
        .trim()
        .max(2000, 'Description cannot exceed 2000 characters')
        .optional()
        .default(''),
      status: z.enum(TASK_STATUSES).optional().default('pending'),
      priority: z.enum(TASK_PRIORITIES).optional().default('medium'),
      dueDate: dueDateSchema,
    })
    .strict(),
};

export const updateTaskSchema = {
  body: z
    .object({
      title: z
        .string()
        .trim()
        .min(1, 'Task title cannot be empty')
        .max(150, 'Task title cannot exceed 150 characters')
        .optional(),
      description: z
        .string()
        .trim()
        .max(2000, 'Description cannot exceed 2000 characters')
        .optional(),
      status: z.enum(TASK_STATUSES).optional(),
      priority: z.enum(TASK_PRIORITIES).optional(),
      dueDate: dueDateSchema,
    })
    .strict()
    .refine(
      (data) => Object.values(data).some((value) => value !== undefined),
      { message: 'At least one field must be provided to update the task' }
    ),
};

export const updateTaskStatusSchema = {
  body: z
    .object({
      status: z.enum(TASK_STATUSES, {
        required_error: 'Status is required',
        invalid_type_error: 'Status must be pending, in-progress, or completed',
      }),
    })
    .strict(),
};

export const taskQuerySchema = {
  query: z.object({
    status: z.enum(TASK_STATUSES).optional(),
    priority: z.enum(TASK_PRIORITIES).optional(),
    page: z.coerce.number().int().min(1).optional().default(1),
    limit: z.coerce.number().int().min(1).max(100).optional().default(10),
    sortBy: z
      .enum(['createdAt', 'updatedAt', 'dueDate', 'priority'])
      .optional()
      .default('createdAt'),
    sortOrder: z.enum(['asc', 'desc']).optional().default('desc'),
  }),
};
