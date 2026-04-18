import type { FastifyReply, FastifyRequest, RouteHandlerMethod } from 'fastify';

/**
 * Wraps an async route handler to ensure unhandled rejections
 * are properly forwarded to Fastify's error handler.
 *
 * While Fastify natively handles async errors, this wrapper provides
 * an explicit safety net and consistent typing for controllers.
 *
 * @param handler - Async route handler function
 * @returns Wrapped handler with error forwarding
 */
export function asyncHandler(
  handler: (request: FastifyRequest, reply: FastifyReply) => Promise<void | FastifyReply>
): RouteHandlerMethod {
  return async (request: FastifyRequest, reply: FastifyReply): Promise<void> => {
    try {
      await handler(request, reply);
    } catch (error: unknown) {
      // Forward to Fastify's global error handler
      throw error;
    }
  };
}
