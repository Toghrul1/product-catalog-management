import { z } from 'zod';
import dotenv from 'dotenv';

// Load .env file before validation
dotenv.config();

/**
 * Zod schema for validating all required environment variables.
 * Crashes immediately with a clear message if any required var is missing.
 * This is the ONLY place process.env should be accessed.
 */
const envSchema = z.object({
  NODE_ENV: z
    .enum(['development', 'test', 'production'])
    .default('development'),

  PORT: z
    .string()
    .transform(Number)
    .pipe(z.number().int().positive())
    .default('3000'),

  MONGODB_URI: z
    .string()
    .min(1, 'MONGODB_URI is required')
    .startsWith('mongodb', 'MONGODB_URI must be a valid MongoDB connection string'),

  JWT_PRIVATE_KEY: z
    .string()
    .min(1, 'JWT_PRIVATE_KEY is required (base64-encoded RS256 PEM)'),

  JWT_PUBLIC_KEY: z
    .string()
    .min(1, 'JWT_PUBLIC_KEY is required (base64-encoded RS256 PEM)'),

  JWT_ACCESS_EXPIRY: z
    .string()
    .default('15m'),

  JWT_REFRESH_EXPIRY: z
    .string()
    .default('7d'),

  BCRYPT_ROUNDS: z
    .string()
    .transform(Number)
    .pipe(z.number().int().min(4).max(20))
    .default('12'),

  RATE_LIMIT_MAX: z
    .string()
    .transform(Number)
    .pipe(z.number().int().positive())
    .default('100'),

  RATE_LIMIT_WINDOW: z
    .string()
    .default('1 minute'),

  CORS_ORIGIN: z
    .string()
    .default('*'),

  LOG_LEVEL: z
    .enum(['trace', 'debug', 'info', 'warn', 'error', 'fatal'])
    .default('info'),
});

/**
 * Parsed and validated environment configuration type.
 */
export type EnvConfig = z.infer<typeof envSchema>;

/**
 * Parse and validate environment variables.
 * Throws immediately with detailed messages if validation fails.
 */
function validateEnv(): EnvConfig {
  const result = envSchema.safeParse(process.env);

  if (!result.success) {
    const errors = result.error.issues.map(
      (issue) => `  ✗ ${issue.path.join('.')}: ${issue.message}`
    );

    /* eslint-disable no-console */
    console.error('\n╔══════════════════════════════════════════════╗');
    console.error('║  FATAL: Environment validation failed        ║');
    console.error('╚══════════════════════════════════════════════╝\n');
    console.error(errors.join('\n'));
    console.error('\nCheck your .env file or environment variables.\n');
    /* eslint-enable no-console */

    process.exit(1);
  }

  return result.data;
}

const envConfig = validateEnv();

/**
 * Decode base64-encoded PEM keys for JWT RS256 signing/verification.
 */
function decodeKey(base64Key: string): string {
  return Buffer.from(base64Key, 'base64').toString('utf-8');
}

/**
 * Immutable, centralized application configuration.
 * All values are validated and typed — never access process.env directly
 * outside this module.
 */
export const config = {
  env: envConfig.NODE_ENV,
  port: envConfig.PORT,
  isProduction: envConfig.NODE_ENV === 'production',
  isDevelopment: envConfig.NODE_ENV === 'development',
  isTest: envConfig.NODE_ENV === 'test',

  db: {
    uri: envConfig.MONGODB_URI,
    options: {
      minPoolSize: 5,
      maxPoolSize: 20,
      serverSelectionTimeoutMS: 5000,
      heartbeatFrequencyMS: 10000,
    },
  } as const,

  jwt: {
    privateKey: decodeKey(envConfig.JWT_PRIVATE_KEY),
    publicKey: decodeKey(envConfig.JWT_PUBLIC_KEY),
    accessExpiry: envConfig.JWT_ACCESS_EXPIRY,
    refreshExpiry: envConfig.JWT_REFRESH_EXPIRY,
  } as const,

  bcrypt: {
    rounds: envConfig.BCRYPT_ROUNDS,
  } as const,

  rateLimit: {
    max: envConfig.RATE_LIMIT_MAX,
    window: envConfig.RATE_LIMIT_WINDOW,
  } as const,

  cors: {
    origin: envConfig.CORS_ORIGIN === '*'
      ? '*'
      : envConfig.CORS_ORIGIN.split(',').map((o) => o.trim()),
  } as const,

  logging: {
    level: envConfig.LOG_LEVEL,
  } as const,
} as const;

export type AppConfig = typeof config;
