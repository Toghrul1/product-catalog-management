import type { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';

/**
 * Augment Fastify types for JWT authentication.
 *
 * `user` is attached to the request via the authenticate preHandler hook.
 * This ensures TypeScript knows about the decoded JWT payload on every request.
 */

/** JWT payload attached to authenticated requests */
export interface JwtPayload {
  sub: string;
  role: 'admin' | 'user';
  jti: string;
  iat?: number;
  exp?: number;
}

declare module 'fastify' {
  interface FastifyRequest {
    /** Decoded JWT payload, available after authenticate hook */
    jwtPayload?: JwtPayload;
  }
}

declare module '@fastify/jwt' {
  interface FastifyJWT {
    payload: JwtPayload;
    user: JwtPayload;
  }
}
