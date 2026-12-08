import { ApiError } from '../utils/ApiError.js';

/**
 * Formats Zod issues into a consistent { field, message } array.
 * @param {import('zod').ZodIssue[]} issues
 * @returns {Array<{field: string, message: string}>}
 */
const formatZodIssues = (issues) =>
  issues.map((issue) => ({
    field: issue.path.join('.') || 'body',
    message: issue.message,
  }));

/**
 * Middleware factory that validates req.body, req.query, and/or req.params using Zod schemas.
 * @param {{ body?: import('zod').ZodTypeAny, query?: import('zod').ZodTypeAny, params?: import('zod').ZodTypeAny }} schemas
 */
export const validate = (schemas) => (req, _res, next) => {
  const collectedErrors = [];

  if (schemas.params) {
    const result = schemas.params.safeParse(req.params);
    if (!result.success) {
      collectedErrors.push(...formatZodIssues(result.error.issues));
    } else {
      req.params = result.data;
    }
  }

  if (schemas.query) {
    const result = schemas.query.safeParse(req.query);
    if (!result.success) {
      collectedErrors.push(...formatZodIssues(result.error.issues));
    } else {
      req.query = result.data;
    }
  }

  if (schemas.body) {
    const result = schemas.body.safeParse(req.body);
    if (!result.success) {
      collectedErrors.push(...formatZodIssues(result.error.issues));
    } else {
      req.body = result.data;
    }
  }

  if (collectedErrors.length > 0) {
    return next(new ApiError(422, 'Validation failed', collectedErrors));
  }

  return next();
};
