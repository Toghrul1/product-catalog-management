import type { ValidationDetail } from '../errors/AppError.js';
import type { ErrorCode } from '../errors/errorCodes.js';
import type { PaginationMeta } from '../types/pagination.types.js';

/**
 * Standard API success response envelope.
 */
export interface ApiSuccessResponse<T> {
  success: true;
  data: T;
  meta: PaginationMeta | null;
  timestamp: string;
}

/**
 * Standard API error response envelope.
 */
export interface ApiErrorResponse {
  success: false;
  error: {
    code: ErrorCode;
    message: string;
    details?: ValidationDetail[];
  };
  timestamp: string;
}

/**
 * Builds a standardized success response envelope.
 *
 * @param data - The response payload
 * @param meta - Optional pagination metadata
 * @returns Formatted success response
 */
export function buildSuccessResponse<T>(
  data: T,
  meta: PaginationMeta | null = null
): ApiSuccessResponse<T> {
  return {
    success: true,
    data,
    meta,
    timestamp: new Date().toISOString(),
  };
}

/**
 * Builds a standardized error response envelope.
 *
 * @param code - Machine-readable error code
 * @param message - Human-readable error message
 * @param details - Optional field-level validation errors
 * @returns Formatted error response
 */
export function buildErrorResponse(
  code: ErrorCode,
  message: string,
  details?: ValidationDetail[]
): ApiErrorResponse {
  const response: ApiErrorResponse = {
    success: false,
    error: {
      code,
      message,
    },
    timestamp: new Date().toISOString(),
  };

  if (details && details.length > 0) {
    response.error.details = details;
  }

  return response;
}
