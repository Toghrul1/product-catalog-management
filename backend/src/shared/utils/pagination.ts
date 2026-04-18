import type {
  PaginationMeta,
  PaginationLinks,
  PaginationParams,
  CursorPayload,
  PaginatedResponse,
} from '../types/pagination.types.js';
import { BadRequestError } from '../errors/AppError.js';
import { ErrorCode } from '../errors/errorCodes.js';

/** Default items per page */
const DEFAULT_LIMIT = 20;

/** Maximum items per page */
const MAX_LIMIT = 100;

/** Minimum page number */
const MIN_PAGE = 1;

/**
 * Parses and validates pagination parameters from query string.
 *
 * Supports two modes:
 * - **Offset mode**: `?page=N&limit=M` (standard numbered pages)
 * - **Cursor mode**: `?cursor=TOKEN&limit=M` (efficient for deep pages)
 *
 * Auto-detects mode based on presence of `cursor` parameter.
 *
 * @param query - Raw query parameters
 * @returns Validated pagination parameters
 * @throws BadRequestError if parameters are invalid
 */
export function parsePaginationParams(
  query: Record<string, unknown>
): PaginationParams {
  const rawLimit = query['limit'];
  const rawPage = query['page'];
  const rawCursor = query['cursor'];

  // ── Validate limit ──────────────────────────────────────
  let limit = DEFAULT_LIMIT;
  if (rawLimit !== undefined) {
    limit = Number(rawLimit);
    if (!Number.isInteger(limit) || limit < 1 || limit > MAX_LIMIT) {
      throw new BadRequestError(
        `Limit must be an integer between 1 and ${MAX_LIMIT}`,
        [{ field: 'limit', message: `Must be between 1 and ${MAX_LIMIT}` }],
        ErrorCode.VALIDATION_ERROR
      );
    }
  }

  // ── Cursor mode ─────────────────────────────────────────
  if (rawCursor !== undefined && rawCursor !== '') {
    const cursor = String(rawCursor);
    validateCursor(cursor);
    return { mode: 'cursor', page: 1, limit, cursor };
  }

  // ── Offset mode ─────────────────────────────────────────
  let page = MIN_PAGE;
  if (rawPage !== undefined) {
    page = Number(rawPage);
    if (!Number.isInteger(page) || page < MIN_PAGE) {
      throw new BadRequestError(
        'Page must be a positive integer',
        [{ field: 'page', message: 'Must be a positive integer' }],
        ErrorCode.INVALID_PAGE
      );
    }
  }

  return { mode: 'offset', page, limit };
}

/**
 * Encodes a cursor payload to a URL-safe base64 string.
 *
 * @param id - MongoDB document _id
 * @param createdAt - Document creation timestamp
 * @returns Base64-encoded cursor string
 */
export function encodeCursor(id: string, createdAt: Date): string {
  const payload: CursorPayload = {
    _id: id,
    createdAt: createdAt.toISOString(),
  };
  return Buffer.from(JSON.stringify(payload)).toString('base64url');
}

/**
 * Decodes a cursor string to extract the _id and createdAt values.
 *
 * @param cursor - Base64-encoded cursor string
 * @returns Decoded cursor payload
 * @throws BadRequestError if the cursor is malformed
 */
export function decodeCursor(cursor: string): CursorPayload {
  try {
    const decoded = Buffer.from(cursor, 'base64url').toString('utf-8');
    const parsed: unknown = JSON.parse(decoded);

    if (
      typeof parsed !== 'object' ||
      parsed === null ||
      !('_id' in parsed) ||
      !('createdAt' in parsed)
    ) {
      throw new Error('Invalid cursor structure');
    }

    const payload = parsed as CursorPayload;

    if (typeof payload._id !== 'string' || typeof payload.createdAt !== 'string') {
      throw new Error('Invalid cursor field types');
    }

    // Validate that createdAt is a valid date
    const date = new Date(payload.createdAt);
    if (isNaN(date.getTime())) {
      throw new Error('Invalid cursor date');
    }

    return payload;
  } catch {
    throw new BadRequestError(
      'Invalid pagination cursor',
      [{ field: 'cursor', message: 'Cursor is malformed or corrupted' }],
      ErrorCode.INVALID_CURSOR
    );
  }
}

/**
 * Validates a cursor string without fully decoding it.
 * Throws on malformed cursors.
 *
 * @param cursor - Cursor string to validate
 */
function validateCursor(cursor: string): void {
  decodeCursor(cursor);
}

/**
 * Builds offset-based pagination metadata.
 *
 * @param total - Total number of matching documents
 * @param page - Current page number
 * @param limit - Items per page
 * @returns Pagination metadata
 */
export function buildOffsetMeta(
  total: number,
  page: number,
  limit: number
): PaginationMeta {
  const totalPages = Math.ceil(total / limit);
  return {
    total,
    page,
    limit,
    totalPages,
    hasNextPage: page < totalPages,
    hasPrevPage: page > 1,
  };
}

/**
 * Builds cursor-based pagination metadata.
 *
 * @param total - Total number of matching documents
 * @param limit - Items per page
 * @param nextCursor - Cursor for the next page (if exists)
 * @param hasPrevPage - Whether a previous page exists
 * @returns Pagination metadata
 */
export function buildCursorMeta(
  total: number,
  limit: number,
  nextCursor?: string,
  hasPrevPage = false
): PaginationMeta {
  return {
    total,
    limit,
    hasNextPage: nextCursor !== undefined,
    hasPrevPage,
    nextCursor,
  };
}

/**
 * Builds HATEOAS navigation links for offset pagination.
 *
 * @param basePath - Base URL path (e.g., /api/v1/products)
 * @param page - Current page
 * @param limit - Items per page
 * @param totalPages - Total number of pages
 * @param queryParams - Additional query parameters to preserve
 * @returns Navigation links object
 */
export function buildOffsetLinks(
  basePath: string,
  page: number,
  limit: number,
  totalPages: number,
  queryParams: Record<string, string> = {}
): PaginationLinks {
  const buildUrl = (p: number): string => {
    const params = new URLSearchParams({ ...queryParams, page: String(p), limit: String(limit) });
    return `${basePath}?${params.toString()}`;
  };

  const links: PaginationLinks = {
    self: buildUrl(page),
    first: buildUrl(1),
  };

  if (page > 1) {
    links.prev = buildUrl(page - 1);
  }

  if (page < totalPages) {
    links.next = buildUrl(page + 1);
  }

  if (totalPages > 0) {
    links.last = buildUrl(totalPages);
  }

  return links;
}

/**
 * Builds HATEOAS navigation links for cursor pagination.
 *
 * @param basePath - Base URL path
 * @param limit - Items per page
 * @param nextCursor - Next page cursor
 * @param queryParams - Additional query parameters to preserve
 * @returns Navigation links object
 */
export function buildCursorLinks(
  basePath: string,
  limit: number,
  nextCursor?: string,
  queryParams: Record<string, string> = {}
): PaginationLinks {
  const params = new URLSearchParams({ ...queryParams, limit: String(limit) });
  const links: PaginationLinks = {
    self: `${basePath}?${params.toString()}`,
  };

  if (nextCursor) {
    const nextParams = new URLSearchParams({
      ...queryParams,
      limit: String(limit),
      cursor: nextCursor,
    });
    links.next = `${basePath}?${nextParams.toString()}`;
  }

  return links;
}
