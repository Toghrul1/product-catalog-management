import type { FastifyReply, FastifyRequest } from 'fastify';
import { ForbiddenError } from '../errors/AppError.js';
import { ErrorCode } from '../errors/errorCodes.js';

/** Valid user roles */
type Role = 'admin' | 'user';

/**
 * Creates a role-based authorization preHandler hook.
 *
 * Must be used AFTER the `authenticate` middleware, which sets
 * `request.jwtPayload`. Checks whether the authenticated user's
 * role is included in the allowed roles list.
 *
 * Usage:
 *   { preHandler: [authenticate, authorize('admin')] }
 *   { preHandler: [authenticate, authorize('admin', 'user')] }
 *
 * @param allowedRoles - One or more roles permitted to access the route
 * @returns Fastify preHandler hook function
 * @throws ForbiddenError if the user's role is not in allowedRoles
 */
export function authorize(
  ...allowedRoles: Role[]
): (request: FastifyRequest, reply: FastifyReply) => Promise<void> {
  return async (request: FastifyRequest, _reply: FastifyReply): Promise<void> => {
    const payload = request.jwtPayload;

    if (!payload) {
      throw new ForbiddenError(
        'Authentication required before authorization',
        ErrorCode.FORBIDDEN
      );
    }

    if (!allowedRoles.includes(payload.role)) {
      throw new ForbiddenError(
        'You do not have permission to access this resource',
        ErrorCode.INSUFFICIENT_PERMISSIONS
      );
    }
  };
}
