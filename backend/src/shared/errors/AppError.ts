import { ErrorCode } from './errorCodes.js';

/**
 * Validation detail structure for field-level errors.
 */
export interface ValidationDetail {
  field: string;
  message: string;
}

/**
 * Base application error class.
 * All custom errors extend this to ensure consistent
 * error shape throughout the application.
 */
export class AppError extends Error {
  public readonly code: ErrorCode;
  public readonly statusCode: number;
  public readonly details: ValidationDetail[];
  public readonly isOperational: boolean;

  constructor(
    code: ErrorCode,
    message: string,
    statusCode: number,
    details: ValidationDetail[] = [],
    isOperational = true
  ) {
    super(message);
    this.code = code;
    this.statusCode = statusCode;
    this.details = details;
    this.isOperational = isOperational;
    this.name = this.constructor.name;

    // Capture stack trace, excluding constructor call from stack
    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * 400 — Bad Request
 * Used for malformed input that doesn't pass basic validation.
 */
export class BadRequestError extends AppError {
  constructor(
    message = 'Bad request',
    details: ValidationDetail[] = [],
    code: ErrorCode = ErrorCode.BAD_REQUEST
  ) {
    super(code, message, 400, details);
  }
}

/**
 * 400 — Validation Error
 * Used for schema/business-rule validation failures with field details.
 */
export class ValidationError extends AppError {
  constructor(
    message = 'Validation failed',
    details: ValidationDetail[] = []
  ) {
    super(ErrorCode.VALIDATION_ERROR, message, 400, details);
  }
}

/**
 * 401 — Unauthorized
 * Used when authentication is missing or invalid.
 */
export class UnauthorizedError extends AppError {
  constructor(
    message = 'Authentication required',
    code: ErrorCode = ErrorCode.UNAUTHORIZED
  ) {
    super(code, message, 401);
  }
}

/**
 * 403 — Forbidden
 * Used when the authenticated user lacks required permissions.
 */
export class ForbiddenError extends AppError {
  constructor(
    message = 'Insufficient permissions',
    code: ErrorCode = ErrorCode.FORBIDDEN
  ) {
    super(code, message, 403);
  }
}

/**
 * 404 — Not Found
 * Used when the requested resource does not exist.
 */
export class NotFoundError extends AppError {
  constructor(
    message = 'Resource not found',
    code: ErrorCode = ErrorCode.NOT_FOUND
  ) {
    super(code, message, 404);
  }
}

/**
 * 409 — Conflict
 * Used when the request conflicts with current resource state
 * (e.g., duplicate email, SKU, or slug).
 */
export class ConflictError extends AppError {
  constructor(
    message = 'Resource already exists',
    code: ErrorCode = ErrorCode.PRODUCT_ALREADY_EXISTS
  ) {
    super(code, message, 409);
  }
}

/**
 * 422 — Unprocessable Entity
 * Used when the input is syntactically valid but violates business rules.
 */
export class UnprocessableError extends AppError {
  constructor(
    message = 'Unprocessable entity',
    code: ErrorCode = ErrorCode.VALIDATION_ERROR
  ) {
    super(code, message, 422);
  }
}

/**
 * 429 — Too Many Requests
 * Used when rate limiting kicks in.
 */
export class RateLimitError extends AppError {
  constructor(message = 'Too many requests, please try again later') {
    super(ErrorCode.RATE_LIMIT_EXCEEDED, message, 429);
  }
}
