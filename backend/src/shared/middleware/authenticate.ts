import type { FastifyReply, FastifyRequest } from 'fastify';
import { UnauthorizedError } from '../errors/AppError.js';
import { ErrorCode } from '../errors/errorCodes.js';
import type { JwtPayload } from '../types/fastify.d.js';

/**
 * JWT authentication preHandler hook.
 *
 * Verifies the JWT access token from the Authorization header,
 * decodes the payload, and attaches it to `request.jwtPayload`.
 *
 * Should be registered as a preHandler on protected routes:
 *   { preHandler: [authenticate] }
 *
 * @throws UnauthorizedError if token is missing, expired, or invalid
 */
export async function authenticate(
  request: FastifyRequest,
  _reply: FastifyReply
): Promise<void> {
  try {
    const decoded = await request.jwtVerify<JwtPayload>();
    request.jwtPayload = decoded;
  } catch (error: unknown) {
    const message =
      error instanceof Error && error.message.includes('expired')
        ? 'Access token has expired'
        : 'Invalid or missing authentication token';

    const code =
      error instanceof Error && error.message.includes('expired')
        ? ErrorCode.TOKEN_EXPIRED
        : ErrorCode.TOKEN_INVALID;

    throw new UnauthorizedError(message, code);
  }
}
