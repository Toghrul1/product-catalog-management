import { Category, type ICategory, type CategoryDocument } from './category.model.js';
import { categoryRepository } from './category.repository.js';
import {
  createCategoryBodySchema,
  updateCategoryBodySchema,
  type CreateCategoryBody,
  type UpdateCategoryBody,
} from './category.zod.js';
import {
  BadRequestError,
  NotFoundError,
  ConflictError,
  UnprocessableError,
} from '../../shared/errors/AppError.js';
import { ErrorCode } from '../../shared/errors/errorCodes.js';
import { sanitizeObject } from '../../shared/utils/sanitize.js';
import { LRUCache } from 'lru-cache';
import slugify from 'slugify';
import type { Types } from 'mongoose';

/** Cache for active categories (5 min TTL) */
const categoryCache = new LRUCache<string, ICategory[]>({
  max: 1, // We only store the full active list right now
  ttl: 1000 * 60 * 5,
});
const CACHE_KEY = 'all_active_categories';

/**
 * Validates Zod schema and returns sanitized data.
 */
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

export async function createCategory(rawBody: unknown): Promise<ICategory> {
  const data = validate<CreateCategoryBody>(createCategoryBodySchema, rawBody);

  // Validate parent category if provided
  if (data.parentCategory) {
    const parentExists = await categoryRepository.checkExists(data.parentCategory);
    if (!parentExists) {
      throw new NotFoundError('Parent category not found', ErrorCode.CATEGORY_NOT_FOUND);
    }
  }

  // Generate predicted slug to check for uniqueness
  const expectedSlug = slugify(data.name, { lower: true, strict: true });
  const existingBySlug = await categoryRepository.findBySlug(expectedSlug);
  if (existingBySlug) {
    throw new ConflictError(
      'A category with a similar name already exists',
      ErrorCode.CATEGORY_SLUG_DUPLICATE
    );
  }

  const category = await Category.create(data);
  categoryCache.delete(CACHE_KEY); // Invalidate cache

  return category.toObject();
}

export async function updateCategory(
  id: string,
  rawBody: unknown
): Promise<ICategory> {
  const data = validate<UpdateCategoryBody>(updateCategoryBodySchema, rawBody);

  const category = await Category.findById(id);
  if (!category) {
    throw new NotFoundError('Category not found', ErrorCode.CATEGORY_NOT_FOUND);
  }

  // Circular reference check
  if (data.parentCategory) {
    if (data.parentCategory === id) {
      throw new UnprocessableError(
        'Category cannot be its own parent',
        ErrorCode.CATEGORY_CIRCULAR_REFERENCE
      );
    }
    const parentExists = await categoryRepository.checkExists(data.parentCategory);
    if (!parentExists) {
      throw new NotFoundError('Parent category not found', ErrorCode.CATEGORY_NOT_FOUND);
    }
  }

  // Name uniqueness check if name is being changed
  if (data.name && data.name !== category.name) {
    const expectedSlug = slugify(data.name, { lower: true, strict: true });
    const existingBySlug = await categoryRepository.findBySlug(expectedSlug);
    if (existingBySlug && existingBySlug._id.toString() !== id) {
      throw new ConflictError(
        'A category with a similar name already exists',
        ErrorCode.CATEGORY_SLUG_DUPLICATE
      );
    }
    category.name = data.name;
    // Slug will auto-update in model pre-validate hook
  }

  if (data.description !== undefined) category.description = data.description;
  if (data.parentCategory !== undefined) category.parentCategory = data.parentCategory as unknown as Types.ObjectId;
  if (data.isActive !== undefined) category.isActive = data.isActive;

  await category.save();
  categoryCache.delete(CACHE_KEY);

  return category.toObject();
}

export async function getCategory(id: string): Promise<ICategory> {
  const category = await categoryRepository.findById(id);
  if (!category) {
    throw new NotFoundError('Category not found', ErrorCode.CATEGORY_NOT_FOUND);
  }
  return category;
}

export async function listActiveCategories(): Promise<ICategory[]> {
  const cached = categoryCache.get(CACHE_KEY);
  if (cached) return cached;

  const categories = await categoryRepository.findAllActive();
  categoryCache.set(CACHE_KEY, categories);
  return categories;
}

export async function deleteCategory(id: string): Promise<void> {
  const category = await Category.findById(id);
  if (!category) {
    throw new NotFoundError('Category not found', ErrorCode.CATEGORY_NOT_FOUND);
  }

  // Check if it has child categories
  const hasSubcategories = await categoryRepository.hasChildren(id);
  if (hasSubcategories) {
    throw new UnprocessableError(
      'Cannot delete category with active subcategories',
      ErrorCode.CATEGORY_HAS_PRODUCTS // Close enough, we can share this logic
    );
  }

  // TODO: Once products are implemented, we need to check if there are any products attached
  // This will be handled by calling a ProductRepository method here

  category.isActive = false;
  await category.save();
  categoryCache.delete(CACHE_KEY);
}
