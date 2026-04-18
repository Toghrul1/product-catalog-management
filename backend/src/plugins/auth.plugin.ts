import fp from 'fastify-plugin';
import fastifyJwt from '@fastify/jwt';
import type { FastifyInstance } from 'fastify';
import { config } from '../config/index.js';

/**
 * JWT authentication plugin.
 *
 * Registers @fastify/jwt with RS256 asymmetric keys.
 * The private key signs tokens; the public key verifies them.
 * Decorates the Fastify instance with `jwt.sign()` and `jwt.verify()`.
 */
export default fp(
  async function authPlugin(fastify: FastifyInstance): Promise<void> {
    await fastify.register(fastifyJwt, {
      secret: {
        private: config.jwt.privateKey,
        public: config.jwt.publicKey,
      },
      sign: {
        algorithm: 'RS256',
        expiresIn: config.jwt.accessExpiry,
      },
      verify: {
        algorithms: ['RS256'],
      },
    });

    fastify.log.info('JWT authentication plugin registered (RS256)');
  },
  {
    name: 'auth-plugin',
  }
);
