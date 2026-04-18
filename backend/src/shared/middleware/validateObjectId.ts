import type { FastifyReply, FastifyRequest } from 'fastify';
import mongoose from 'mongoose';
import { BadRequestError } from '../errors/AppError.js';
import { ErrorCode } from '../errors/errorCodes.js';

/**
 * MongoDB ObjectId parameter validation preHandler.
 *
 * Validates that the `:id` route parameter is a valid MongoDB ObjectId
 * before any DB query is executed. Prevents CastError chain from Mongoose.
 *
 * Usage:
 *   { preHandler: [validateObjectId] }
 *
 * @throws BadRequestError if the :id param is not a valid ObjectId
 */
export async function validateObjectId(
  request: FastifyRequest,
  _reply: FastifyReply
): Promise<void> {
  const params = request.params as Record<string, string>;
  const id = params['id'];

  if (id && !mongoose.Types.ObjectId.isValid(id)) {
    throw new BadRequestError(
      'Invalid resource ID format',
      [{ field: 'id', message: 'Must be a valid 24-character hex string' }],
      ErrorCode.INVALID_OBJECT_ID
    );
  }
}
