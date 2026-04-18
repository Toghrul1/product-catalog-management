import pino from 'pino';

/**
 * Application-wide logger factory.
 *
 * Uses Pino for structured JSON logging with zero-overhead.
 * In development, uses pino-pretty for human-readable console output.
 * In production, outputs raw JSON for log aggregation systems.
 *
 * Usage:
 *   import { createLogger } from '@shared/utils/logger.js';
 *   const log = createLogger('product.service');
 *   log.info({ productId }, 'Product created');
 */

const LOG_LEVEL = process.env['LOG_LEVEL'] ?? 'info';
const IS_DEVELOPMENT = process.env['NODE_ENV'] !== 'production';

/**
 * Base Pino logger instance.
 * Fastify uses this internally; child loggers inherit from it.
 */
export const baseLogger: pino.Logger = pino({
  level: LOG_LEVEL,
  ...(IS_DEVELOPMENT
    ? {
        transport: {
          target: 'pino-pretty',
          options: {
            colorize: true,
            translateTime: 'SYS:yyyy-mm-dd HH:MM:ss.l',
            ignore: 'pid,hostname',
          },
        },
      }
    : {}),
  serializers: {
    err: pino.stdSerializers.err,
    req: pino.stdSerializers.req,
    res: pino.stdSerializers.res,
  },
  // Redact sensitive fields from logs
  redact: {
    paths: [
      'req.headers.authorization',
      'req.headers.cookie',
      'password',
      'token',
      'refreshToken',
      'accessToken',
    ],
    censor: '[REDACTED]',
  },
});

/**
 * Creates a child logger scoped to a specific module.
 *
 * @param module - Module name for log context (e.g., 'product.service')
 * @returns Child Pino logger instance
 */
export function createLogger(module: string): pino.Logger {
  return baseLogger.child({ module });
}
