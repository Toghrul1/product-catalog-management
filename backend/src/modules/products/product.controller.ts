import type { FastifyReply, FastifyRequest } from 'fastify';
import {
  createProduct,
  updateProduct,
  getProduct,
  listProducts,
  deleteProduct,
} from './product.service.js';

function buildSuccessResponse(data: unknown, meta?: unknown) {
  return {
    success: true,
    data,
    meta: meta ?? null,
    timestamp: new Date().toISOString(),
  };
}

export async function createProductHandler(
  request: FastifyRequest,
  reply: FastifyReply
): Promise<void> {
  const product = await createProduct(request.body);
  reply.status(201).send(buildSuccessResponse(product));
}

export async function updateProductHandler(
  request: FastifyRequest,
  reply: FastifyReply
): Promise<void> {
  const { id } = request.params as { id: string };
  const product = await updateProduct(id, request.body);
  reply.status(200).send(buildSuccessResponse(product));
}

export async function getProductHandler(
  request: FastifyRequest,
  reply: FastifyReply
): Promise<void> {
  const { identifier } = request.params as { identifier: string };
  const product = await getProduct(identifier);
  reply.status(200).send(buildSuccessResponse(product));
}

export async function listProductsHandler(
  request: FastifyRequest,
  reply: FastifyReply
): Promise<void> {
  const result = await listProducts(request.query);
  reply.status(200).send(buildSuccessResponse(result.data, { pagination: result.pagination }));
}

export async function deleteProductHandler(
  request: FastifyRequest,
  reply: FastifyReply
): Promise<void> {
  const { id } = request.params as { id: string };
  await deleteProduct(id);
  reply.status(204).send();
}
