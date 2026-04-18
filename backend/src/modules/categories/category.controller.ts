import type { FastifyReply, FastifyRequest } from 'fastify';
import {
  createCategory,
  updateCategory,
  getCategory,
  listActiveCategories,
  deleteCategory,
} from './category.service.js';
import { buildSuccessResponse } from '../../shared/utils/responseBuilder.js';

export async function createCategoryHandler(
  request: FastifyRequest,
  reply: FastifyReply
): Promise<void> {
  const category = await createCategory(request.body);
  reply.status(201).send(buildSuccessResponse(category));
}

export async function updateCategoryHandler(
  request: FastifyRequest,
  reply: FastifyReply
): Promise<void> {
  const { id } = request.params as { id: string };
  const category = await updateCategory(id, request.body);
  reply.status(200).send(buildSuccessResponse(category));
}

export async function getCategoryHandler(
  request: FastifyRequest,
  reply: FastifyReply
): Promise<void> {
  const { id } = request.params as { id: string };
  const category = await getCategory(id);
  reply.status(200).send(buildSuccessResponse(category));
}

export async function listCategoriesHandler(
  _request: FastifyRequest,
  reply: FastifyReply
): Promise<void> {
  const categories = await listActiveCategories();
  reply.status(200).send(buildSuccessResponse(categories));
}

export async function deleteCategoryHandler(
  request: FastifyRequest,
  reply: FastifyReply
): Promise<void> {
  const { id } = request.params as { id: string };
  await deleteCategory(id);
  reply.status(204).send();
}
