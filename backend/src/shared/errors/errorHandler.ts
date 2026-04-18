import type { FastifyError, FastifyReply, FastifyRequest } from 'fastify';
import {
  AppError,
  UnauthorizedError,
  ConflictError,
  ValidationError,
} from './AppError.js';
import { ErrorCode } from './errorCodes.js';
import { buildErrorResponse } from '../utils/responseBuilder.js';

/**
 * Mongoose validation error shape (subset for type safety).
 */
interface MongooseValidationError {
  name: 'ValidationError';
  errors: Record<string, { message: string; path: string }>;
}

/**
 * MongoDB duplicate key error shape.
 */
interface MongoDuplicateKeyError {
  code: number;
  keyPattern?: Record<string, number>;
}

/**
 * Determines if an error is a Mongoose ValidationError.
 */
function isMongooseValidationError(
  error: unknown
): error is MongooseValidationError {
  return (
    typeof error === 'object' &&
    error !== null &&
    'name' in error &&
    (error as MongooseValidationError).name === 'ValidationError' &&
    'errors' in error
  );
}

/**
 * Determines if an error is a MongoDB duplicate key error (code 11000).
 */
function isMongoDuplicateKeyError(
  error: unknown
): error is MongoDuplicateKeyError {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    (error as MongoDuplicateKeyError).code === 11000
  );
}

/**
 * Determines if an error is a Mongoose CastError (invalid ObjectId, etc.).
 */
function isMongooseCastError(
  error: unknown
): error is { name: 'CastError'; path: string; value: unknown } {
  return (
    typeof error === 'object' &&
    error !== null &&
    'name' in error &&
    (error as { name: string }).name === 'CastError'
  );
}

/**
 * Determines if an error is a JWT error from @fastify/jwt.
 */
function isJwtError(error: unknown): error is { code: string; message: string } {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    typeof (error as { code: unknown }).code === 'string' &&
    ((error as { code: string }).code.startsWith('FST_JWT') ||
      (error as { code: string }).code === 'FAST_JWT_EXPIRED' ||
      (error as { code: string }).code === 'FAST_JWT_INVALID_SIGNATURE')
  );
}

/**
 * Global Fastify error handler.
 * Converts all known error types into the standardized API error envelope.
 * Never leaks internal details (stack traces, DB messages) in production.
 */
export function globalErrorHandler(
  error: FastifyError | Error,
  request: FastifyRequest,
  reply: FastifyReply
): void {
  const isProduction = process.env['NODE_ENV'] === 'production';

  // ── Known application errors ──────────────────────────────
  if (error instanceof AppError) {
    request.log.warn(
      { err: error, errorCode: error.code, statusCode: error.statusCode },
      error.message
    );
    reply
      .status(error.statusCode)
      .send(buildErrorResponse(error.code, error.message, error.details));
    return;
  }

  // ── Fastify validation errors (Ajv schema validation) ─────
  if ('validation' in error && Array.isArray((error as FastifyError).validation)) {
    const details = ((error as FastifyError).validation ?? []).map((v) => ({
      field: String(v.params?.['missingProperty'] ?? v.instancePath?.replace('/', '') ?? 'unknown'),
      message: v.message ?? 'Validation error',
    }));
    request.log.warn({ err: error, details }, 'Request validation failed');
    reply
      .status(400)
      .send(
        buildErrorResponse(
          ErrorCode.VALIDATION_ERROR,
          'Request validation failed',
          details
        )
      );
    return;
  }

  // ── Mongoose ValidationError ──────────────────────────────
  if (isMongooseValidationError(error)) {
    const details = Object.values(error.errors).map((e) => ({
      field: e.path,
      message: e.message,
    }));
    request.log.warn({ err: error, details }, 'Mongoose validation failed');
    reply
      .status(400)
      .send(
        buildErrorResponse(
          ErrorCode.VALIDATION_ERROR,
          'Validation failed',
          details
        )
      );
    return;
  }

  // ── Mongoose CastError (invalid ObjectId, etc.) ───────────
  if (isMongooseCastError(error)) {
    request.log.warn({ err: error }, 'Invalid ID format');
    reply
      .status(400)
      .send(
        buildErrorResponse(
          ErrorCode.INVALID_OBJECT_ID,
          'Invalid ID format',
          [{ field: error.path, message: 'Must be a valid identifier' }]
        )
      );
    return;
  }

  // ── MongoDB duplicate key error ───────────────────────────
  if (isMongoDuplicateKeyError(error)) {
    const keyPatternObj = (error as MongoDuplicateKeyError).keyPattern ?? {};
    const duplicateField = Object.keys(keyPatternObj)[0] ?? 'unknown';
    const conflictErr = new ConflictError(
      `A resource with this ${duplicateField} already exists`
    );
    request.log.warn(
      { err: error, duplicateField },
      'Duplicate key violation'
    );
    reply
      .status(conflictErr.statusCode)
      .send(
        buildErrorResponse(conflictErr.code, conflictErr.message)
      );
    return;
  }

  // ── JWT errors ────────────────────────────────────────────
  if (isJwtError(error)) {
    const jwtErr = new UnauthorizedError(
      'Invalid or expired authentication token',
      ErrorCode.TOKEN_INVALID
    );
    request.log.warn({ err: error }, 'JWT authentication failed');
    reply
      .status(jwtErr.statusCode)
      .send(buildErrorResponse(jwtErr.code, jwtErr.message));
    return;
  }

  // ── Unknown / unexpected errors ───────────────────────────
  request.log.error(
    {
      err: error,
      stack: error.stack,
      method: request.method,
      url: request.url,
    },
    'Unhandled error'
  );

  const message = isProduction
    ? 'An unexpected error occurred'
    : error.message || 'An unexpected error occurred';

  reply
    .status(500)
    .send(
      buildErrorResponse(ErrorCode.INTERNAL_SERVER_ERROR, message)
    );
}
