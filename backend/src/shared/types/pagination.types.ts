/**
 * Shared pagination types used across all paginated endpoints.
 */

/**
 * Pagination metadata included in paginated API responses.
 */
export interface PaginationMeta {
  /** Total number of matching documents */
  total: number;
  /** Current page number (offset mode only) */
  page?: number;
  /** Items per page */
  limit: number;
  /** Total number of pages (offset mode only) */
  totalPages?: number;
  /** Whether a next page/cursor exists */
  hasNextPage: boolean;
  /** Whether a previous page/cursor exists */
  hasPrevPage: boolean;
  /** Next cursor token (cursor mode only) */
  nextCursor?: string;
  /** Previous cursor token (cursor mode only) */
  prevCursor?: string;
}

/**
 * HATEOAS navigation links for paginated responses.
 */
export interface PaginationLinks {
  self: string;
  first?: string;
  prev?: string;
  next?: string;
  last?: string;
}

/**
 * Full paginated response wrapper.
 */
export interface PaginatedResponse<T> {
  data: T[];
  meta: PaginationMeta;
  links: PaginationLinks;
}

/**
 * Parsed pagination parameters from query string.
 */
export interface PaginationParams {
  mode: 'offset' | 'cursor';
  page: number;
  limit: number;
  cursor?: string;
}

/**
 * Decoded cursor payload structure.
 */
export interface CursorPayload {
  _id: string;
  createdAt: string;
}
