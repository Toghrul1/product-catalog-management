import { z } from 'zod';

/**
 * Zod schemas for auth domain validation.
 * These provide rich business-rule validation beyond what Ajv handles.
 */

/** Password complexity requirements */
const PASSWORD_MIN_LENGTH = 8;
const PASSWORD_MAX_LENGTH = 128;

/**
 * Register request body schema.
 */
export const registerBodySchema = z.object({
  email: z
    .string({
      required_error: 'Email is required',
    })
    .email('Invalid email address')
    .max(254, 'Email must not exceed 254 characters')
    .transform((val) => val.toLowerCase().trim()),

  password: z
    .string({
      required_error: 'Password is required',
    })
    .min(PASSWORD_MIN_LENGTH, `Password must be at least ${PASSWORD_MIN_LENGTH} characters`)
    .max(PASSWORD_MAX_LENGTH, `Password must not exceed ${PASSWORD_MAX_LENGTH} characters`)
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]).{8,}$/,
      'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character'
    ),

  role: z
    .enum(['admin', 'user'], {
      errorMap: () => ({ message: 'Role must be either admin or user' }),
    })
    .optional()
    .default('user'),
});

/**
 * Login request body schema.
 */
export const loginBodySchema = z.object({
  email: z
    .string({
      required_error: 'Email is required',
    })
    .email('Invalid email address')
    .transform((val) => val.toLowerCase().trim()),

  password: z
    .string({
      required_error: 'Password is required',
    })
    .min(1, 'Password is required'),
});

/**
 * Refresh token request body schema.
 */
export const refreshBodySchema = z.object({
  refreshToken: z
    .string({
      required_error: 'Refresh token is required',
    })
    .min(1, 'Refresh token is required'),
});

/** Inferred types from Zod schemas */
export type RegisterBody = z.infer<typeof registerBodySchema>;
export type LoginBody = z.infer<typeof loginBodySchema>;
export type RefreshBody = z.infer<typeof refreshBodySchema>;
