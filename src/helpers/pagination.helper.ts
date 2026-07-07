export interface PaginationOptions {
  page: number;
  limit: number;
  skip: number;
  sort: Record<string, 1 | -1>;
}

export interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 100;

export function parsePagination(query: Record<string, any>): PaginationOptions {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(MAX_LIMIT, Math.max(1, Number(query.limit) || DEFAULT_LIMIT));

  let sort: Record<string, 1 | -1> = { createdAt: -1 };
  if (typeof query.sortBy === 'string' && query.sortBy.trim()) {
    sort = { [query.sortBy.trim()]: query.sortOrder === 'asc' ? 1 : -1 };
  }

  return { page, limit, skip: (page - 1) * limit, sort };
}

export function buildPaginatedResult<T>(
  items: T[],
  total: number,
  { page, limit }: Pick<PaginationOptions, 'page' | 'limit'>
): PaginatedResult<T> {
  return {
    items,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit) || 1
  };
}
