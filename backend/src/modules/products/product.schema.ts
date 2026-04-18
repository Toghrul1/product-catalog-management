/**
 * Fastify JSON schemas (Ajv) for product endpoints.
 */

const productResponseProperties = {
  _id: { type: 'string' },
  name: { type: 'string' },
  slug: { type: 'string' },
  sku: { type: 'string' },
  description: { type: 'string' },
  price: { type: 'number' },
  stock: { type: 'number' },
  categories: { type: 'array', items: { type: 'string' } },
  attributes: {
    type: 'array',
    items: {
      type: 'object',
      properties: {
        name: { type: 'string' },
        value: { type: 'string' },
      },
    },
  },
  images: { type: 'array', items: { type: 'string' } },
  isActive: { type: 'boolean' },
  createdAt: { type: 'string', format: 'date-time' },
  updatedAt: { type: 'string', format: 'date-time' },
} as const;

function successEnvelope(dataProperty: Record<string, unknown>, includeMeta = false) {
  const schema: Record<string, unknown> = {
    type: 'object',
    properties: {
      success: { type: 'boolean', enum: [true] },
      data: dataProperty,
      meta: { type: 'null' },
      timestamp: { type: 'string', format: 'date-time' },
    },
  };

  if (includeMeta) {
    (schema as any).properties.meta = {
      type: 'object',
      properties: {
        pagination: {
          type: 'object',
          properties: {
            total: { type: 'number' },
            page: { type: 'number' },
            limit: { type: 'number' },
            pages: { type: 'number' },
          },
        },
      },
    };
  }

  return schema;
}

const errorResponse = {
  type: 'object',
  properties: {
    success: { type: 'boolean', enum: [false] },
    error: {
      type: 'object',
      properties: {
        code: { type: 'string' },
        message: { type: 'string' },
        details: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              field: { type: 'string' },
              message: { type: 'string' },
            },
          },
        },
      },
    },
    timestamp: { type: 'string', format: 'date-time' },
  },
} as const;

export const createProductSchema = {
  tags: ['Products'],
  summary: 'Create a new product',
  security: [{ bearerAuth: [] }],
  body: {
    type: 'object',
    required: ['name', 'sku', 'description', 'price'],
    properties: {
      name: { type: 'string', maxLength: 200 },
      sku: { type: 'string', maxLength: 50 },
      description: { type: 'string', maxLength: 2000 },
      price: { type: 'number', minimum: 0 },
      stock: { type: 'integer', minimum: 0, default: 0 },
      categories: { type: 'array', items: { type: 'string', pattern: '^[0-9a-fA-F]{24}$' } },
      attributes: {
        type: 'array',
        items: {
          type: 'object',
          properties: { name: { type: 'string' }, value: { type: 'string' } },
        },
      },
      images: { type: 'array', items: { type: 'string' } },
      isActive: { type: 'boolean', default: true },
    },
    additionalProperties: false,
  },
  response: {
    201: successEnvelope({
      type: 'object',
      properties: productResponseProperties,
    }),
    400: errorResponse,
    401: errorResponse,
    403: errorResponse,
    409: errorResponse,
  },
} as const;

export const updateProductSchema = {
  tags: ['Products'],
  summary: 'Update an existing product',
  security: [{ bearerAuth: [] }],
  params: {
    type: 'object',
    required: ['id'],
    properties: {
      id: { type: 'string', pattern: '^[0-9a-fA-F]{24}$' },
    },
  },
  response: {
    200: successEnvelope({
      type: 'object',
      properties: productResponseProperties,
    }),
    400: errorResponse,
    404: errorResponse,
  },
} as const;

export const listProductsSchema = {
  tags: ['Products'],
  summary: 'List and filter products',
  description: 'Rich filtering interface supporting text search, category linking, price bounding, and attributes sorting.',
  querystring: {
    type: 'object',
    properties: {
      page: { type: 'string', pattern: '^[1-9][0-9]*$' },
      limit: { type: 'string', pattern: '^[1-9][0-9]*$' },
      search: { type: 'string' },
      category: { type: 'string', pattern: '^[0-9a-fA-F]{24}$' },
      minPrice: { type: 'string' },
      maxPrice: { type: 'string' },
      inStock: { type: 'string', enum: ['true', 'false'] },
      sortBy: { type: 'string', enum: ['price_asc', 'price_desc', 'newest', 'name_asc'] },
    },
    additionalProperties: true, // Allow generic attributes like ?attrs.color=red parsed in logic
  },
  response: {
    200: successEnvelope({
      type: 'array',
      items: {
        type: 'object',
        properties: productResponseProperties,
      },
    }, true),
    400: errorResponse,
  },
} as const;

export const getProductSchema = {
  tags: ['Products'],
  summary: 'Get product by ID or Slug',
  params: {
    type: 'object',
    required: ['identifier'],
    properties: {
      identifier: { type: 'string' },
    },
  },
  response: {
    200: successEnvelope({
      type: 'object',
      properties: productResponseProperties,
    }),
    404: errorResponse,
  },
} as const;

export const deleteProductSchema = {
  tags: ['Products'],
  summary: 'Soft-delete product',
  security: [{ bearerAuth: [] }],
  params: {
    type: 'object',
    required: ['id'],
    properties: {
      id: { type: 'string', pattern: '^[0-9a-fA-F]{24}$' },
    },
  },
  response: {
    204: { type: 'null' },
    404: errorResponse,
  },
} as const;
