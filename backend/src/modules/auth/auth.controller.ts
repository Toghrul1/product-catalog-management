import type { FastifyReply, FastifyRequest } from 'fastify';
import {
  registerUser,
  loginUser,
  refreshTokens,
  logoutUser,
} from './auth.service.js';
import { buildSuccessResponse } from '../../shared/utils/responseBuilder.js';
import type { JwtPayload } from '../../shared/types/fastify.d.js';

/**
 * Auth controller — thin layer that:
 * 1. Extracts data from the request
 * 2. Delegates to the service layer
 * 3. Formats and sends the response
 *
 * No business logic lives here.
 */

/**
 * POST /api/v1/auth/register
 * Creates a new user account and returns JWT tokens.
 */
export async function registerHandler(
  request: FastifyRequest,
  reply: FastifyReply
): Promise<void> {
  const result = await registerUser(request.server, request.body);

  reply.status(201).send(
    buildSuccessResponse({
      user: result.user,
      accessToken: result.accessToken,
      refreshToken: result.refreshToken,
      expiresIn: result.expiresIn,
      tokenType: result.tokenType,
    })
  );
}

/**
 * POST /api/v1/auth/login
 * Authenticates user with email + password, returns tokens.
 */
export async function loginHandler(
  request: FastifyRequest,
  reply: FastifyReply
): Promise<void> {
  const result = await loginUser(request.server, request.body);

  reply.status(200).send(
    buildSuccessResponse({
      user: result.user,
      accessToken: result.accessToken,
      refreshToken: result.refreshToken,
      expiresIn: result.expiresIn,
      tokenType: result.tokenType,
    })
  );
}

/**
 * POST /api/v1/auth/refresh
 * Refreshes access token using a valid refresh token.
 */
export async function refreshHandler(
  request: FastifyRequest,
  reply: FastifyReply
): Promise<void> {
  const body = request.body as { refreshToken: string };
  const tokens = await refreshTokens(request.server, body.refreshToken);

  reply.status(200).send(buildSuccessResponse(tokens));
}

/**
 * POST /api/v1/auth/logout
 * Revokes the refresh token. Requires authentication.
 */
export async function logoutHandler(
  request: FastifyRequest,
  reply: FastifyReply
): Promise<void> {
  const body = request.body as { refreshToken: string };
  const userPayload = request.jwtPayload as JwtPayload;

  await logoutUser(body.refreshToken, userPayload);

  reply.status(200).send(
    buildSuccessResponse({ message: 'Logged out successfully' })
  );
}
