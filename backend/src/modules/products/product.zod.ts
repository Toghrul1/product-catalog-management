import { z } from 'zod';

const attributeSchema = z.object({
  name: z.string().min(1).max(100).trim(),
  value: z.string().min(1).max(200).trim(),
});

export const createProductBodySchema = z.object({
  name: z.string().min(1).max(200).trim(),
  sku: z.string().min(1).max(50).trim().toUpperCase(),
  description: z.string().min(1).max(2000),
  price: z.number().min(0, 'Price must be non-negative'),
  stock: z.number().int().min(0, 'Stock must be non-negative').default(0),
  categories: z
    .array(z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid category ID'))
    .default([]),
  attributes: z.array(attributeSchema).default([]),
  images: z.array(z.string().url()).default([]),
  isActive: z.boolean().default(true),
});

export const updateProductBodySchema = createProductBodySchema.partial();

// Complex Product Query Filter Schema
export const productQueryFilterSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  search: z.string().trim().optional(),
  category: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid category ID').optional(),
  minPrice: z.coerce.number().min(0).optional(),
  maxPrice: z.coerce.number().min(0).optional(),
  inStock: z.enum(['true', 'false']).transform((v) => v === 'true').optional(),
  sortBy: z.enum(['price_asc', 'price_desc', 'newest', 'name_asc']).default('newest'),
  // Allow custom attributes filtering format: attr:color=red
  attributes: z.record(z.string(), z.string()).optional(),
}).refine((data) => {
  if (data.minPrice !== undefined && data.maxPrice !== undefined) {
    return data.maxPrice >= data.minPrice;
  }
  return true;
}, {
  message: 'maxPrice must be greater than or equal to minPrice',
  path: ['maxPrice'],
});

export type CreateProductBody = z.infer<typeof createProductBodySchema>;
export type UpdateProductBody = z.infer<typeof updateProductBodySchema>;
export type ProductQueryFilters = z.infer<typeof productQueryFilterSchema>;
