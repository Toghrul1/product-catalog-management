import type { FastifyInstance } from 'fastify';
import {
  createProductHandler,
  updateProductHandler,
  getProductHandler,
  listProductsHandler,
  deleteProductHandler,
} from './product.controller.js';
import {
  createProductSchema,
  updateProductSchema,
  getProductSchema,
  listProductsSchema,
  deleteProductSchema,
} from './product.schema.js';
import { authenticate } from '../../shared/middleware/authenticate.js';
import { authorize } from '../../shared/middleware/authorize.js';
import { validateObjectId } from '../../shared/middleware/validateObjectId.js';

export default async function productRoutes(fastify: FastifyInstance): Promise<void> {
  // Public Routes - Listing and Fetching do not require auth
  fastify.get('/', {
    schema: listProductsSchema,
    handler: listProductsHandler,
  });

  fastify.get('/:identifier', {
    schema: getProductSchema,
    handler: getProductHandler,
  });

  // Admin Routes - State mutations require Admin role
  fastify.post('/', {
    schema: createProductSchema,
    preHandler: [authenticate, authorize('admin')],
    handler: createProductHandler,
  });

  fastify.patch('/:id', {
    schema: updateProductSchema,
    preHandler: [validateObjectId, authenticate, authorize('admin')],
    handler: updateProductHandler,
  });

  fastify.delete('/:id', {
    schema: deleteProductSchema,
    preHandler: [validateObjectId, authenticate, authorize('admin')],
    handler: deleteProductHandler,
  });
}
