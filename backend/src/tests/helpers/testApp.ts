import { createApp } from '../../app.js';
import type { FastifyInstance } from 'fastify';

/**
 * Creates a Fastify test instance.
 *
 * Uses the same app factory as production but without starting
 * the HTTP listener. Designed for use with fastify.inject().
 *
 * @returns Ready-to-test Fastify instance
 */
export async function buildTestApp(): Promise<FastifyInstance> {
  const app = await createApp();
  await app.ready();
  return app;
}
