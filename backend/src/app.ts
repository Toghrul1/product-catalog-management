import crypto from 'node:crypto';
import Fastify, { type FastifyInstance } from 'fastify';
import compress from '@fastify/compress';
import cookie from '@fastify/cookie';
import { baseLogger } from './shared/utils/logger.js';
import { globalErrorHandler } from './shared/errors/errorHandler.js';
import { getDatabaseStatus } from './config/database.js';
import { buildSuccessResponse } from './shared/utils/responseBuilder.js';

// Plugins
import authPlugin from './plugins/auth.plugin.js';
import helmetPlugin from './plugins/helmet.plugin.js';
import rateLimitPlugin from './plugins/rateLimit.plugin.js';
import corsPlugin from './plugins/cors.plugin.js';
import swaggerPlugin from './plugins/swagger.plugin.js';
import staticPlugin from '@fastify/static';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Routes
import authRoutes from './modules/auth/auth.routes.js';
import categoryRoutes from './modules/categories/category.routes.js';
import productRoutes from './modules/products/product.routes.js';
import statsRoutes from './modules/stats/stats.routes.js';

/**
 * Creates and configures a Fastify application instance.
 *
 * This factory function supports both production and testing contexts.
 * All plugins, middleware, routes, and error handlers are registered here.
 *
 * Architecture flow:
 *   Request → Helmet → CORS → Rate Limit → Route → Controller →
 *   Service → Repository → Mongoose → MongoDB
 *
 * @returns Configured Fastify instance ready to listen
 */
export async function createApp(): Promise<FastifyInstance> {
  const app = Fastify({
    logger: true,
    ignoreTrailingSlash: true,
    requestIdHeader: 'x-request-id',
    genReqId: () => crypto.randomUUID(),
    ajv: {
      customOptions: {
        removeAdditional: 'all',
        coerceTypes: true,
        useDefaults: true,
        allErrors: true,
      },
    },
  });

  // ── Global error handler ──────────────────────────────────
  app.setErrorHandler(globalErrorHandler);

  // ── Security & infrastructure plugins ─────────────────────
  await app.register(helmetPlugin);
  await app.register(corsPlugin);
  await app.register(rateLimitPlugin);
  await app.register(authPlugin);
  await app.register(swaggerPlugin);

  // ── Compression (responses > 1KB) ─────────────────────────
  await app.register(compress, {
    threshold: 1024,
    encodings: ['gzip', 'deflate'],
  });

  // ── Cookie support (for refresh tokens) ───────────────────
  await app.register(cookie, {
    parseOptions: {},
  });

  // ── Root landing page ─────────────────────────────────────
  app.get('/', {
    schema: { hide: true },
    handler: async (_request, reply) => {
      return reply.type('text/html').send(`
        <!DOCTYPE html>
        <html lang="en">
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>SyntecxHub Catalog API | Production</title>
          <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;600&display=swap" rel="stylesheet">
          <style>
            :root {
              --bg: #0f172a;
              --text: #f8fafc;
              --accent: #38bdf8;
              --card: #1e293b;
            }
            body {
              font-family: 'Outfit', sans-serif;
              background-color: var(--bg);
              color: var(--text);
              display: flex;
              flex-direction: column;
              align-items: center;
              justify-content: center;
              min-height: 100vh;
              margin: 0;
            }
            .hero {
              text-align: center;
              padding: 4rem;
              background: radial-gradient(circle at top, #1e293b 0%, #0f172a 100%);
              border-radius: 2rem;
              box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
              border: 1px solid rgba(255, 255, 255, 0.1);
            }
            h1 { font-size: 3.5rem; margin-bottom: 1rem; background: linear-gradient(to right, #38bdf8, #818cf8); -webkit-background-clip: text; -webkit-text-fill-color: transparent; letter-spacing: -0.02em; }
            p { font-size: 1.25rem; opacity: 0.7; margin-bottom: 3rem; max-width: 600px; line-height: 1.6; }
            .btn {
              display: inline-block;
              padding: 1rem 2rem;
              background-color: var(--accent);
              color: var(--bg);
              text-decoration: none;
              font-weight: 600;
              border-radius: 0.75rem;
              transition: all 0.2s ease;
            }
            .btn:hover {
              transform: translateY(-2px);
              box-shadow: 0 10px 20px -5px rgba(56, 189, 248, 0.5);
              filter: brightness(1.1);
            }
            .status { margin-top: 3rem; font-size: 0.95rem; color: #64748b; font-weight: 400; }
            .dot { height: 10px; width: 10px; background-color: #10b981; border-radius: 50%; display: inline-block; margin-right: 8px; box-shadow: 0 0 12px #10b981; }
          </style>
        </head>
        <body>
          <div class="hero">
            <h1>SyntecxHub Catalog API</h1>
            <p>Production-grade RESTful orchestration for catalog management, built with Fastify, TypeScript, and MongoDB.</p>
            <a href="/docs" class="btn">View API Documentation</a>
            <div class="status">
              <span class="dot"></span> All systems operational
            </div>
          </div>
        </body>
        </html>
      `);
    },
  });

  // ── Health check endpoints ────────────────────────────────
  app.get('/health', {
    schema: {
      tags: ['Health'],
      summary: 'Health check',
      description: 'Returns service health status and DB connectivity',
      response: {
        200: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            data: {
              type: 'object',
              properties: {
                status: { type: 'string' },
                uptime: { type: 'number' },
                timestamp: { type: 'string' },
                database: {
                  type: 'object',
                  properties: {
                    isConnected: { type: 'boolean' },
                    readyState: { type: 'number' },
                    readyStateText: { type: 'string' },
                  },
                },
              },
            },
            meta: { type: 'null' },
            timestamp: { type: 'string' },
          },
        },
      },
    },
    handler: async (_request, _reply) => {
      const dbStatus = getDatabaseStatus();
      return buildSuccessResponse({
        status: dbStatus.isConnected ? 'healthy' : 'degraded',
        uptime: process.uptime(),
        timestamp: new Date().toISOString(),
        database: dbStatus,
      });
    },
  });

  app.get('/health/ready', {
    schema: {
      tags: ['Health'],
      summary: 'Readiness check',
      description: 'Returns whether the service is ready to accept requests',
    },
    handler: async (_request, reply) => {
      const dbStatus = getDatabaseStatus();
      const ready = dbStatus.isConnected;

      const payload = buildSuccessResponse({
        ready,
        checks: { database: dbStatus.isConnected },
      });

      return reply.status(ready ? 200 : 503).send(payload);
    },
  });

  // ── Register application routes ───────────────────────────
  await app.register(authRoutes, { prefix: '/api/v1/auth' });
  await app.register(categoryRoutes, { prefix: '/api/v1/categories' });
  await app.register(productRoutes, { prefix: '/api/v1/products' });
  await app.register(statsRoutes, { prefix: '/api/v1/stats' });

  return app;
}
