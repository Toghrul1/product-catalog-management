/**
 * Fastify JSON schemas (Ajv) for auth endpoint I/O serialization.
 * These handle fast request/response validation at the transport layer.
 */

/** Shared token response properties */
const tokenResponseProperties = {
  accessToken: { type: 'string' },
  refreshToken: { type: 'string' },
  expiresIn: { type: 'string' },
  tokenType: { type: 'string', enum: ['Bearer'] },
} as const;

/** Shared user response properties */
const userResponseProperties = {
  _id: { type: 'string' },
  email: { type: 'string', format: 'email' },
  role: { type: 'string', enum: ['admin', 'user'] },
  isActive: { type: 'boolean' },
  createdAt: { type: 'string', format: 'date-time' },
  updatedAt: { type: 'string', format: 'date-time' },
} as const;

/** Standard success envelope wrapper */
function successEnvelope(dataProperties: Record<string, unknown>): Record<string, unknown> {
  return {
    type: 'object',
    properties: {
      success: { type: 'boolean', enum: [true] },
      data: {
        type: 'object',
        properties: dataProperties,
      },
      meta: { type: 'null' },
      timestamp: { type: 'string', format: 'date-time' },
    },
  };
}

/** Standard error envelope */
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

// ── Register ─────────────────────────────────────────────────

export const registerSchema = {
  tags: ['Auth'],
  summary: 'Register a new user',
  description: 'Creates a new user account with email and password. Returns JWT tokens.',
  body: {
    type: 'object',
    required: ['email', 'password'],
    properties: {
      email: { type: 'string', format: 'email', maxLength: 254 },
      password: { type: 'string', minLength: 8, maxLength: 128 },
      role: { type: 'string', enum: ['admin', 'user'], default: 'user' },
    },
    additionalProperties: false,
  },
  response: {
    201: successEnvelope({
      user: { type: 'object', properties: userResponseProperties },
      ...tokenResponseProperties,
    }),
    400: errorResponse,
    409: errorResponse,
  },
} as const;

// ── Login ────────────────────────────────────────────────────

export const loginSchema = {
  tags: ['Auth'],
  summary: 'Login with email and password',
  description: 'Authenticates a user and returns JWT access and refresh tokens.',
  body: {
    type: 'object',
    required: ['email', 'password'],
    properties: {
      email: { type: 'string', format: 'email' },
      password: { type: 'string', minLength: 1 },
    },
    additionalProperties: false,
  },
  response: {
    200: successEnvelope({
      user: { type: 'object', properties: userResponseProperties },
      ...tokenResponseProperties,
    }),
    400: errorResponse,
    401: errorResponse,
  },
} as const;

// ── Refresh Token ────────────────────────────────────────────

export const refreshSchema = {
  tags: ['Auth'],
  summary: 'Refresh access token',
  description:
    'Exchanges a valid refresh token for a new access + refresh token pair. ' +
    'The old refresh token is invalidated (rotation).',
  body: {
    type: 'object',
    required: ['refreshToken'],
    properties: {
      refreshToken: { type: 'string' },
    },
    additionalProperties: false,
  },
  response: {
    200: successEnvelope(tokenResponseProperties),
    401: errorResponse,
  },
} as const;

// ── Logout ───────────────────────────────────────────────────

export const logoutSchema = {
  tags: ['Auth'],
  summary: 'Logout and invalidate refresh token',
  description: 'Revokes the current refresh token. Requires authentication.',
  security: [{ bearerAuth: [] }],
  body: {
    type: 'object',
    required: ['refreshToken'],
    properties: {
      refreshToken: { type: 'string' },
    },
    additionalProperties: false,
  },
  response: {
    200: successEnvelope({
      message: { type: 'string' },
    }),
    401: errorResponse,
  },
} as const;
