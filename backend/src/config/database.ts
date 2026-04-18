import mongoose from 'mongoose';
import { createLogger } from '../shared/utils/logger.js';

const logger = createLogger('database');

/** Maximum number of connection retries before giving up */
const MAX_RETRIES = 5;

/** Delay between retries in milliseconds (exponential backoff base) */
const RETRY_DELAY_MS = 3000;

/**
 * Connects to MongoDB with exponential backoff retry logic.
 *
 * @param uri - MongoDB connection string
 * @param options - Mongoose connection options
 * @returns Mongoose connection instance
 * @throws Error after all retries are exhausted
 */
export async function connectDatabase(
  uri: string,
  options: mongoose.ConnectOptions = {}
): Promise<typeof mongoose> {
  let retries = 0;

  while (retries < MAX_RETRIES) {
    try {
      logger.info(
        { attempt: retries + 1, maxRetries: MAX_RETRIES },
        'Connecting to MongoDB...'
      );

      const connection = await mongoose.connect(uri, {
        minPoolSize: 5,
        maxPoolSize: 20,
        serverSelectionTimeoutMS: 5000,
        heartbeatFrequencyMS: 10000,
        ...options,
      });

      logger.info(
        { host: connection.connection.host, name: connection.connection.name },
        'MongoDB connected successfully'
      );

      // ── Connection event listeners ─────────────────────────
      mongoose.connection.on('error', (err: Error) => {
        logger.error({ err }, 'MongoDB connection error');
      });

      mongoose.connection.on('disconnected', () => {
        logger.warn('MongoDB disconnected');
      });

      mongoose.connection.on('reconnected', () => {
        logger.info('MongoDB reconnected');
      });

      return connection;
    } catch (error: unknown) {
      retries++;
      const delay = RETRY_DELAY_MS * Math.pow(2, retries - 1);

      if (retries >= MAX_RETRIES) {
        logger.fatal(
          { err: error, retries },
          'Failed to connect to MongoDB after maximum retries'
        );
        throw error;
      }

      logger.warn(
        { err: error, attempt: retries, nextRetryMs: delay },
        'MongoDB connection failed, retrying...'
      );

      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }

  // TypeScript exhaustiveness — should never reach here
  throw new Error('Unexpected: exceeded retry loop without connecting');
}

/**
 * Gracefully disconnects from MongoDB.
 * Should be called during application shutdown.
 */
export async function disconnectDatabase(): Promise<void> {
  try {
    await mongoose.disconnect();
    logger.info('MongoDB disconnected gracefully');
  } catch (error: unknown) {
    logger.error({ err: error }, 'Error during MongoDB disconnection');
    throw error;
  }
}

/**
 * Returns the current MongoDB connection state.
 * Useful for health checks.
 *
 * @returns Connection readiness state
 */
export function getDatabaseStatus(): {
  isConnected: boolean;
  readyState: number;
  readyStateText: string;
} {
  const readyState = mongoose.connection.readyState;
  const stateMap: Record<number, string> = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };

  return {
    isConnected: readyState === 1,
    readyState,
    readyStateText: stateMap[readyState] ?? 'unknown',
  };
}
