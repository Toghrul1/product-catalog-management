import type { SwaggerOptions } from '@fastify/swagger';
import type { FastifySwaggerUiOptions } from '@fastify/swagger-ui';

/**
 * OpenAPI 3.1 specification metadata for @fastify/swagger.
 */
export const swaggerConfig: SwaggerOptions = {
  openapi: {
    openapi: '3.1.0',
    info: {
      title: 'SyntecxHub Catalog Manager',
      description:
        'A production-grade RESTful API for managing product catalogs, categories, and authentication. ' +
        'Supports full-text search, dual pagination (offset + cursor), aggregation pipelines, and RBAC.',
      version: '1.0.0',
      contact: {
        name: 'API Support',
        email: 'support@productcatalog.dev',
      },
      license: {
        name: 'MIT',
        url: 'https://opensource.org/licenses/MIT',
      },
    },
    servers: [
      {
        url: 'http://localhost:3000',
        description: 'Development server',
      },
    ],
    tags: [
      { name: 'Auth', description: 'Authentication & authorization endpoints' },
      { name: 'Products', description: 'Product catalog management' },
      { name: 'Categories', description: 'Product category management' },
      { name: 'Health', description: 'Service health checks' },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'RS256 JWT access token',
        },
      },
    },
  },
};

/**
 * Swagger UI configuration for the /docs endpoint.
 */
export const swaggerUiConfig: FastifySwaggerUiOptions = {
  routePrefix: '/docs',
  uiConfig: {
    docExpansion: 'list',
    deepLinking: true,
    defaultModelsExpandDepth: 3,
    defaultModelExpandDepth: 3,
    tryItOutEnabled: true,
  },
  staticCSP: true,
};
