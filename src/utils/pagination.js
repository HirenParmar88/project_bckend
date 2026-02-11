// src/utils/pagination.js

export const getPagination = (query) => {
  const page = Math.max(parseInt(query.page, 10) || 1, 1);
  const rawLimit = parseInt(query.limit, 10) || 10;
  const limit = Math.min(Math.max(rawLimit, 1), 100);

  const skip = (page - 1) * limit;

  return { page, limit, skip };
};
