/**
 * Centralized error codes for the entire application.
 * Each code maps to a specific error scenario, enabling consistent
 * machine-readable error identification across all API responses.
 */
export const ErrorCode = {
  // ── Generic ──────────────────────────────────────────────
  INTERNAL_SERVER_ERROR: 'INTERNAL_SERVER_ERROR',
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  NOT_FOUND: 'NOT_FOUND',
  BAD_REQUEST: 'BAD_REQUEST',

  // ── Authentication ───────────────────────────────────────
  UNAUTHORIZED: 'UNAUTHORIZED',
  INVALID_CREDENTIALS: 'INVALID_CREDENTIALS',
  TOKEN_EXPIRED: 'TOKEN_EXPIRED',
  TOKEN_INVALID: 'TOKEN_INVALID',
  TOKEN_REVOKED: 'TOKEN_REVOKED',
  REFRESH_TOKEN_REQUIRED: 'REFRESH_TOKEN_REQUIRED',
  REFRESH_TOKEN_INVALID: 'REFRESH_TOKEN_INVALID',
  REFRESH_TOKEN_REUSE_DETECTED: 'REFRESH_TOKEN_REUSE_DETECTED',

  // ── Authorization ────────────────────────────────────────
  FORBIDDEN: 'FORBIDDEN',
  INSUFFICIENT_PERMISSIONS: 'INSUFFICIENT_PERMISSIONS',
  ACCOUNT_DISABLED: 'ACCOUNT_DISABLED',

  // ── User ─────────────────────────────────────────────────
  USER_NOT_FOUND: 'USER_NOT_FOUND',
  USER_ALREADY_EXISTS: 'USER_ALREADY_EXISTS',
  EMAIL_ALREADY_REGISTERED: 'EMAIL_ALREADY_REGISTERED',

  // ── Product ──────────────────────────────────────────────
  PRODUCT_NOT_FOUND: 'PRODUCT_NOT_FOUND',
  PRODUCT_ALREADY_EXISTS: 'PRODUCT_ALREADY_EXISTS',
  PRODUCT_SKU_DUPLICATE: 'PRODUCT_SKU_DUPLICATE',
  PRODUCT_SLUG_DUPLICATE: 'PRODUCT_SLUG_DUPLICATE',
  PRODUCT_INVALID_STATUS: 'PRODUCT_INVALID_STATUS',
  PRODUCT_INSUFFICIENT_STOCK: 'PRODUCT_INSUFFICIENT_STOCK',

  // ── Category ─────────────────────────────────────────────
  CATEGORY_NOT_FOUND: 'CATEGORY_NOT_FOUND',
  CATEGORY_ALREADY_EXISTS: 'CATEGORY_ALREADY_EXISTS',
  CATEGORY_SLUG_DUPLICATE: 'CATEGORY_SLUG_DUPLICATE',
  CATEGORY_HAS_PRODUCTS: 'CATEGORY_HAS_PRODUCTS',
  CATEGORY_CIRCULAR_REFERENCE: 'CATEGORY_CIRCULAR_REFERENCE',

  // ── Pagination ───────────────────────────────────────────
  INVALID_CURSOR: 'INVALID_CURSOR',
  INVALID_PAGE: 'INVALID_PAGE',

  // ── Rate Limiting ────────────────────────────────────────
  RATE_LIMIT_EXCEEDED: 'RATE_LIMIT_EXCEEDED',

  // ── Input Sanitization ───────────────────────────────────
  MALICIOUS_INPUT_DETECTED: 'MALICIOUS_INPUT_DETECTED',
  INVALID_OBJECT_ID: 'INVALID_OBJECT_ID',
  NOSQL_INJECTION_DETECTED: 'NOSQL_INJECTION_DETECTED',
} as const;

export type ErrorCode = (typeof ErrorCode)[keyof typeof ErrorCode];
