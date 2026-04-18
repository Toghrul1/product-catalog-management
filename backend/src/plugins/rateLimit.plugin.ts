import fp from 'fastify-plugin';
import rateLimit from '@fastify/rate-limit';
import type { FastifyInstance } from 'fastify';
import { config } from '../config/index.js';
import { buildErrorResponse } from '../shared/utils/responseBuilder.js';
import { ErrorCode } from '../shared/errors/errorCodes.js';

/**
 * Rate limiting plugin.
 *
 * Applies global rate limiting per IP address.
 * Auth endpoints receive stricter limits (configured per-route).
 * Returns 429 with Retry-After header when exceeded.
 */
export default fp(
  async function rateLimitPlugin(fastify: FastifyInstance): Promise<void> {
    await fastify.register(rateLimit, {
      max: config.rateLimit.max,
      timeWindow: config.rateLimit.window,
      allowList: [],
      addHeadersOnExceeding: {
        'x-ratelimit-limit': true,
        'x-ratelimit-remaining': true,
        'x-ratelimit-reset': true,
      },
      addHeaders: {
        'x-ratelimit-limit': true,
        'x-ratelimit-remaining': true,
        'x-ratelimit-reset': true,
        'retry-after': true,
      },
      errorResponseBuilder: (_request, context) => {
        return buildErrorResponse(
          ErrorCode.RATE_LIMIT_EXCEEDED,
          `Rate limit exceeded. Maximum ${context.max} requests per ${context.after}. Please try again later.`
        );
      },
    });

    fastify.log.info(
      { max: config.rateLimit.max, window: config.rateLimit.window },
      'Rate limiting plugin registered'
    );
  },
  {
    name: 'rate-limit-plugin',
  }
);
