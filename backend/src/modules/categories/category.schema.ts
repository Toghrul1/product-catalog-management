const categoryResponseProperties = {
  _id: { type: 'string' },
  name: { type: 'string' },
  slug: { type: 'string' },
  description: { type: 'string' },
  parentCategory: { type: 'string', nullable: true },
  isActive: { type: 'boolean' },
  createdAt: { type: 'string', format: 'date-time' },
  updatedAt: { type: 'string', format: 'date-time' },
} as const;

function successEnvelope(dataProperty: Record<string, unknown>): Record<string, unknown> {
  return {
    type: 'object',
    properties: {
      success: { type: 'boolean', enum: [true] },
      data: dataProperty,
      meta: { type: 'null' },
      timestamp: { type: 'string', format: 'date-time' },
    },
  };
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

export const createCategorySchema = {
  tags: ['Categories'],
  summary: 'Create a new category',
  security: [{ bearerAuth: [] }],
  body: {
    type: 'object',
    required: ['name'],
    properties: {
      name: { type: 'string', maxLength: 100 },
      description: { type: 'string', maxLength: 500 },
      parentCategory: { type: 'string', pattern: '^[0-9a-fA-F]{24}$' },
      isActive: { type: 'boolean', default: true },
    },
    additionalProperties: false,
  },
  response: {
    201: successEnvelope({
      type: 'object',
      properties: categoryResponseProperties,
    }),
    400: errorResponse,
    401: errorResponse,
    403: errorResponse,
    409: errorResponse,
  },
} as const;

export const updateCategorySchema = {
  tags: ['Categories'],
  summary: 'Update a category',
  security: [{ bearerAuth: [] }],
  params: {
    type: 'object',
    required: ['id'],
    properties: {
      id: { type: 'string', pattern: '^[0-9a-fA-F]{24}$' },
    },
  },
  body: {
    type: 'object',
    properties: {
      name: { type: 'string', maxLength: 100 },
      description: { type: 'string', maxLength: 500 },
      parentCategory: { type: 'string', pattern: '^[0-9a-fA-F]{24}$' },
      isActive: { type: 'boolean' },
    },
    additionalProperties: false,
  },
  response: {
    200: successEnvelope({
      type: 'object',
      properties: categoryResponseProperties,
    }),
    400: errorResponse,
    401: errorResponse,
    403: errorResponse,
    404: errorResponse,
  },
} as const;

export const getCategorySchema = {
  tags: ['Categories'],
  summary: 'Get category by ID',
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
      properties: categoryResponseProperties,
    }),
    400: errorResponse,
    404: errorResponse,
  },
} as const;

export const listCategoriesSchema = {
  tags: ['Categories'],
  summary: 'List all active categories',
  response: {
    200: successEnvelope({
      type: 'array',
      items: {
        type: 'object',
        properties: categoryResponseProperties,
      },
    }),
  },
} as const;

export const deleteCategorySchema = {
  tags: ['Categories'],
  summary: 'Soft-delete category',
  security: [{ bearerAuth: [] }],
  params: {
    type: 'object',
    required: ['id'],
    properties: {
      id: { type: 'string', pattern: '^[0-9a-fA-F]{24}$' },
    },
  },
  response: {
    204: {
      type: 'null',
    },
    400: errorResponse,
    401: errorResponse,
    403: errorResponse,
    404: errorResponse,
    422: errorResponse, // If category has products or subcategories
  },
} as const;
