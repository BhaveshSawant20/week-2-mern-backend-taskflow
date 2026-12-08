import { z } from 'zod';

const tagsSchema = z
  .array(
    z
      .string()
      .trim()
      .min(1, 'Tags cannot be empty strings')
      .max(30, 'Each tag cannot exceed 30 characters')
  )
  .max(20, 'A note cannot have more than 20 tags')
  .optional();

export const createNoteSchema = {
  body: z
    .object({
      title: z
        .string({ required_error: 'Note title is required' })
        .trim()
        .min(1, 'Note title cannot be empty')
        .max(150, 'Note title cannot exceed 150 characters'),
      content: z
        .string({ required_error: 'Note content is required' })
        .trim()
        .min(1, 'Note content cannot be empty')
        .max(10000, 'Note content cannot exceed 10000 characters'),
      category: z
        .string()
        .trim()
        .min(1, 'Category cannot be empty')
        .max(50, 'Category cannot exceed 50 characters')
        .optional()
        .default('general'),
      tags: tagsSchema.default([]),
      isPinned: z.boolean().optional().default(false),
    })
    .strict(),
};

export const updateNoteSchema = {
  body: z
    .object({
      title: z
        .string()
        .trim()
        .min(1, 'Note title cannot be empty')
        .max(150, 'Note title cannot exceed 150 characters')
        .optional(),
      content: z
        .string()
        .trim()
        .min(1, 'Note content cannot be empty')
        .max(10000, 'Note content cannot exceed 10000 characters')
        .optional(),
      category: z
        .string()
        .trim()
        .min(1, 'Category cannot be empty')
        .max(50, 'Category cannot exceed 50 characters')
        .optional(),
      tags: tagsSchema,
    })
    .strict()
    .refine(
      (data) => Object.values(data).some((value) => value !== undefined),
      { message: 'At least one field (title, content, category, or tags) must be provided' }
    ),
};

export const pinNoteSchema = {
  body: z
    .object({
      isPinned: z.boolean().optional(),
    })
    .strict()
    .optional()
    .default({}),
};

export const noteQuerySchema = {
  query: z.object({
    search: z.string().trim().max(100).optional(),
    category: z.string().trim().max(50).optional(),
    tag: z.string().trim().max(30).optional(),
    isPinned: z
      .enum(['true', 'false'])
      .transform((val) => val === 'true')
      .optional(),
    page: z.coerce.number().int().min(1).optional().default(1),
    limit: z.coerce.number().int().min(1).max(100).optional().default(10),
  }),
};
