import fp from 'fastify-plugin';
import swagger from '@fastify/swagger';
import swaggerUi from '@fastify/swagger-ui';
import type { FastifyInstance } from 'fastify';
import { swaggerConfig, swaggerUiConfig } from '../config/swagger.js';

/**
 * Swagger / OpenAPI documentation plugin.
 *
 * Registers @fastify/swagger for auto-generating the OpenAPI 3.1 spec
 * from route schemas, and @fastify/swagger-ui to serve the interactive
 * documentation at /docs.
 */
export default fp(
  async function swaggerPlugin(fastify: FastifyInstance): Promise<void> {
    await fastify.register(swagger, swaggerConfig);
    await fastify.register(swaggerUi, swaggerUiConfig);

    fastify.log.info('Swagger documentation plugin registered at /docs');
  },
  {
    name: 'swagger-plugin',
  }
);
