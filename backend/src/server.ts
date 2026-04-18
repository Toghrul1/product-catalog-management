import { createApp } from './app.js';
import { config } from './config/index.js';
import { connectDatabase, disconnectDatabase } from './config/database.js';
import { createLogger } from './shared/utils/logger.js';

const logger = createLogger('server');

/**
 * Application entry point.
 *
 * Connects to MongoDB, creates the Fastify app, and starts listening.
 * Handles graceful shutdown on SIGTERM and SIGINT signals.
 */
async function main(): Promise<void> {
  let isShuttingDown = false;

  try {
    // ── Connect to MongoDB ──────────────────────────────────
    try {
      await connectDatabase(config.db.uri, config.db.options);
    } catch (error) {
      logger.error('Database connection failed. Server will start in "Degraded Mode" (No DB connectivity).');
    }

    // ── Create and start Fastify app ────────────────────────
    const app = await createApp();

    await app.listen({
      port: config.port,
      host: '0.0.0.0',
    });

    logger.info(
      {
        port: config.port,
        env: config.env,
        docs: `http://localhost:${config.port}/docs`,
      },
      `Server started successfully`
    );

    // ── Graceful shutdown handler ───────────────────────────
    const shutdown = async (signal: string): Promise<void> => {
      if (isShuttingDown) {
        return;
      }
      isShuttingDown = true;

      logger.info({ signal }, 'Received shutdown signal, gracefully shutting down...');

      try {
        // Stop accepting new connections
        await app.close();
        logger.info('Fastify server closed');

        // Disconnect from MongoDB
        await disconnectDatabase();
        logger.info('Database disconnected');

        logger.info('Graceful shutdown complete');
        process.exit(0);
      } catch (error: unknown) {
        logger.fatal({ err: error }, 'Error during graceful shutdown');
        process.exit(1);
      }
    };

    // Register signal handlers
    process.on('SIGTERM', () => void shutdown('SIGTERM'));
    process.on('SIGINT', () => void shutdown('SIGINT'));

    // Handle unhandled rejections
    process.on('unhandledRejection', (reason: unknown) => {
      logger.fatal({ err: reason }, 'Unhandled rejection — shutting down');
      void shutdown('unhandledRejection');
    });

    // Handle uncaught exceptions
    process.on('uncaughtException', (error: Error) => {
      logger.fatal({ err: error }, 'Uncaught exception — shutting down');
      void shutdown('uncaughtException');
    });
  } catch (error: unknown) {
    logger.fatal({ err: error }, 'Failed to start server');
    process.exit(1);
  }
}

// ── Start the application ─────────────────────────────────
void main();
