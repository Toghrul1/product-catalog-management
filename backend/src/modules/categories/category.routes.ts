import type { FastifyInstance } from 'fastify';
import {
  createCategoryHandler,
  updateCategoryHandler,
  getCategoryHandler,
  listCategoriesHandler,
  deleteCategoryHandler,
} from './category.controller.js';
import {
  createCategorySchema,
  updateCategorySchema,
  getCategorySchema,
  listCategoriesSchema,
  deleteCategorySchema,
} from './category.schema.js';
import { authenticate } from '../../shared/middleware/authenticate.js';
import { authorize } from '../../shared/middleware/authorize.js';
import { validateObjectId } from '../../shared/middleware/validateObjectId.js';

export default async function categoryRoutes(fastify: FastifyInstance): Promise<void> {
  // Public Routes
  fastify.get('/', {
    schema: listCategoriesSchema,
    handler: listCategoriesHandler,
  });

  fastify.get('/:id', {
    schema: getCategorySchema,
    preHandler: [validateObjectId],
    handler: getCategoryHandler,
  });

  // Admin Routes
  fastify.post('/', {
    schema: createCategorySchema,
    preHandler: [authenticate, authorize('admin')],
    handler: createCategoryHandler,
  });

  fastify.patch('/:id', {
    schema: updateCategorySchema,
    preHandler: [validateObjectId, authenticate, authorize('admin')],
    handler: updateCategoryHandler,
  });

  fastify.delete('/:id', {
    schema: deleteCategorySchema,
    preHandler: [validateObjectId, authenticate, authorize('admin')],
    handler: deleteCategoryHandler,
  });
}
