/**
 * Computes pagination metadata for list endpoints.
 * @param {number} total - Total matching documents
 * @param {number} page - Current 1-based page number
 * @param {number} limit - Page size
 */
export const buildPaginationMeta = (total, page, limit) => {
  const totalPages = Math.max(1, Math.ceil(total / limit));
  return {
    total,
    page,
    limit,
    totalPages,
    hasNextPage: page < totalPages,
    hasPrevPage: page > 1,
  };
};
