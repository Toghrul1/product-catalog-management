import fp from 'fastify-plugin';
import cors from '@fastify/cors';
import type { FastifyInstance } from 'fastify';
import { config } from '../config/index.js';

/**
 * CORS policy plugin.
 *
 * Configures Cross-Origin Resource Sharing using allowlisted origins
 * from environment configuration. Supports credentials for trusted origins.
 * Caches preflight responses for 86400 seconds (24 hours).
 */
export default fp(
  async function corsPlugin(fastify: FastifyInstance): Promise<void> {
    const isWildcard = config.cors.origin === '*';

    await fastify.register(cors, {
      origin: isWildcard ? true : (config.cors.origin as string[]),
      credentials: !isWildcard,
      methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: [
        'Content-Type',
        'Authorization',
        'X-Request-ID',
        'Accept',
      ],
      exposedHeaders: [
        'X-RateLimit-Limit',
        'X-RateLimit-Remaining',
        'X-RateLimit-Reset',
        'X-Request-ID',
      ],
      maxAge: 86400,
      preflight: true,
    });

    fastify.log.info(
      { origin: config.cors.origin },
      'CORS plugin registered'
    );
  },
  {
    name: 'cors-plugin',
  }
);
