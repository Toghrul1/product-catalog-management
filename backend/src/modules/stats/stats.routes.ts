import type { FastifyInstance } from 'fastify';
import { getDashboardStats } from './stats.controller.js';
import { authenticate } from '../../shared/middleware/authenticate.js';

export default async function statsRoutes(fastify: FastifyInstance): Promise<void> {
  fastify.get('/', {
    preHandler: [authenticate],
    handler: async () => {
      return getDashboardStats();
    }
  });
}
