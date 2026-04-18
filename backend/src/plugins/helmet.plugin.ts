import fp from 'fastify-plugin';
import helmet from '@fastify/helmet';
import type { FastifyInstance } from 'fastify';

/**
 * Security headers plugin via @fastify/helmet.
 *
 * Sets strict HTTP security headers to protect against:
 * - XSS (Content-Security-Policy)
 * - Clickjacking (X-Frame-Options)
 * - MIME sniffing (X-Content-Type-Options)
 * - Referrer leakage (Referrer-Policy)
 * - Downgrade attacks (Strict-Transport-Security)
 */
export default fp(
  async function helmetPlugin(fastify: FastifyInstance): Promise<void> {
    await fastify.register(helmet, {
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'", "'unsafe-inline'"],
          styleSrc: ["'self'", "'unsafe-inline'"],
          imgSrc: ["'self'", 'data:', 'https:'],
          fontSrc: ["'self'"],
          objectSrc: ["'none'"],
          frameAncestors: ["'none'"],
        },
      },
      crossOriginEmbedderPolicy: false, // Allow Swagger UI assets
      xFrameOptions: { action: 'deny' },
      referrerPolicy: { policy: 'no-referrer' },
      hsts: {
        maxAge: 31536000,
        includeSubDomains: true,
      },
    });

    fastify.log.info('Helmet security headers plugin registered');
  },
  {
    name: 'helmet-plugin',
  }
);
