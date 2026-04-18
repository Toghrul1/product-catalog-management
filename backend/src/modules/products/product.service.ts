import { Product, type IProduct } from './product.model.js';
import { productRepository } from './product.repository.js';
import { categoryRepository } from '../categories/category.repository.js';
import {
  createProductBodySchema,
  updateProductBodySchema,
  productQueryFilterSchema,
  type CreateProductBody,
  type UpdateProductBody,
  type ProductQueryFilters,
} from './product.zod.js';
import {
  BadRequestError,
  NotFoundError,
  ConflictError,
  UnprocessableError,
} from '../../shared/errors/AppError.js';
import { ErrorCode } from '../../shared/errors/errorCodes.js';
import { sanitizeObject } from '../../shared/utils/sanitize.js';
import slugify from 'slugify';

function validate<T>(schema: any, rawData: unknown): T {
  const sanitized = sanitizeObject(rawData);
  const parseResult = schema.safeParse(sanitized);

  if (!parseResult.success) {
    const details = parseResult.error.issues.map((issue: any) => ({
      field: issue.path.join('.'),
      message: issue.message,
    }));
    throw new BadRequestError('Validation failed', details, ErrorCode.VALIDATION_ERROR);
  }
  return parseResult.data;
}

/**
 * Validates that all requested category IDs actually exist and are active.
 */
async function validateCategories(categoryIds: string[]): Promise<void> {
  const uniqueIds = [...new Set(categoryIds)];
  for (const id of uniqueIds) {
    const exists = await categoryRepository.checkExists(id);
    if (!exists) {
      throw new NotFoundError(`Category ${id} not found`, ErrorCode.CATEGORY_NOT_FOUND);
    }
  }
}

export async function createProduct(rawBody: unknown): Promise<IProduct> {
  const data = validate<CreateProductBody>(createProductBodySchema, rawBody);

  const existingSku = await productRepository.findBySku(data.sku);
  if (existingSku) {
    throw new ConflictError('A product with this SKU already exists', 'PRODUCT_SKU_DUPLICATE');
  }

  const expectedSlug = slugify(data.name, { lower: true, strict: true });
  const existingName = await productRepository.findByIdentifier(expectedSlug);
  if (existingName) {
    throw new ConflictError('A product with a similar name already exists', 'PRODUCT_SLUG_DUPLICATE');
  }

  if (data.categories && data.categories.length > 0) {
    await validateCategories(data.categories);
  }

  const product = await Product.create(data);
  return product.toObject();
}

export async function updateProduct(id: string, rawBody: unknown): Promise<IProduct> {
  const data = validate<UpdateProductBody>(updateProductBodySchema, rawBody);
  const product = await Product.findById(id);

  if (!product) {
    throw new NotFoundError('Product not found', ErrorCode.PRODUCT_NOT_FOUND);
  }

  if (data.sku && data.sku !== product.sku) {
    const existingSku = await productRepository.findBySku(data.sku);
    if (existingSku) {
      throw new ConflictError('SKU is already in use by another product', 'PRODUCT_SKU_DUPLICATE');
    }
    product.sku = data.sku;
  }

  if (data.name && data.name !== product.name) {
    const expectedSlug = slugify(data.name, { lower: true, strict: true });
    const existingName = await productRepository.findByIdentifier(expectedSlug);
    if (existingName && existingName._id.toString() !== id) {
      throw new ConflictError('A product with a similar name already exists', 'PRODUCT_SLUG_DUPLICATE');
    }
    product.name = data.name;
  }

  if (data.categories && data.categories.length > 0) {
    await validateCategories(data.categories);
  }

  if (data.description !== undefined) product.description = data.description;
  if (data.price !== undefined) product.price = data.price;
  if (data.stock !== undefined) product.stock = data.stock;
  // @ts-ignore Mongoose document arrays handle this assignment
  if (data.categories !== undefined) product.categories = data.categories as any;
  if (data.attributes !== undefined) product.attributes = data.attributes;
  if (data.images !== undefined) product.images = data.images;
  if (data.isActive !== undefined) product.isActive = data.isActive;

  await product.save();
  return product.toObject();
}

export async function getProduct(identifier: string): Promise<IProduct> {
  const product = await productRepository.findByIdentifier(identifier);
  if (!product) {
    throw new NotFoundError('Product not found', ErrorCode.PRODUCT_NOT_FOUND);
  }
  return product;
}

export async function listProducts(rawQuery: any): Promise<{
  data: IProduct[];
  pagination: { total: number; page: number; limit: number; pages: number };
}> {
  // Extract custom attributes from query (e.g., attr.color=red)
  const attributes: Record<string, string> = {};
  for (const [key, value] of Object.entries(rawQuery)) {
    if (key.startsWith('attr.') && typeof value === 'string') {
      const attrName = key.replace('attr.', '');
      attributes[attrName] = value;
    }
  }

  // Pre-prepare generic query string keys
  const parsedOpts = { ...rawQuery, attributes };
  const params = validate<ProductQueryFilters>(productQueryFilterSchema, parsedOpts);

  const { products, total } = await productRepository.findWithFilters(params);

  return {
    data: products,
    pagination: {
      total,
      page: params.page,
      limit: params.limit,
      pages: Math.ceil(total / params.limit) || 1,
    },
  };
}

export async function deleteProduct(id: string): Promise<void> {
  const product = await Product.findById(id);
  if (!product) {
    throw new NotFoundError('Product not found', ErrorCode.PRODUCT_NOT_FOUND);
  }

  product.isActive = false;
  await product.save();
}
