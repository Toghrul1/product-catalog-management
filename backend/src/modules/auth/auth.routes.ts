import type { FastifyInstance } from 'fastify';
import {
  registerHandler,
  loginHandler,
  refreshHandler,
  logoutHandler,
} from './auth.controller.js';
import {
  registerSchema,
  loginSchema,
  refreshSchema,
  logoutSchema,
} from './auth.schema.js';
import { authenticate } from '../../shared/middleware/authenticate.js';

/** Stricter rate limit for auth endpoints (10 req/min) */
const AUTH_RATE_LIMIT = {
  config: {
    rateLimit: {
      max: 10,
      timeWindow: '1 minute',
    },
  },
};

/**
 * Auth route definitions.
 *
 * Registers all authentication-related endpoints under the /api/v1/auth prefix.
 * Public routes (register, login, refresh) have stricter rate limiting.
 * Logout requires a valid access token.
 */
export default async function authRoutes(
  fastify: FastifyInstance
): Promise<void> {
  // POST /api/v1/auth/register — Public
  fastify.post('/register', {
    schema: registerSchema,
    ...AUTH_RATE_LIMIT,
    handler: registerHandler,
  });

  // POST /api/v1/auth/login — Public
  fastify.post('/login', {
    schema: loginSchema,
    ...AUTH_RATE_LIMIT,
    handler: loginHandler,
  });

  // POST /api/v1/auth/refresh — Public
  fastify.post('/refresh', {
    schema: refreshSchema,
    ...AUTH_RATE_LIMIT,
    handler: refreshHandler,
  });

  // POST /api/v1/auth/logout — Authenticated
  fastify.post('/logout', {
    schema: logoutSchema,
    preHandler: [authenticate],
    handler: logoutHandler,
  });
}
