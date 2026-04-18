import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { buildTestApp } from '../../tests/helpers/testApp.js';
import { createUserFixture } from '../../tests/helpers/fixtures.js';
import type { FastifyInstance } from 'fastify';
import { User, RefreshToken } from './user.model.js';

describe('Auth Module Integration Tests', () => {
  let app: FastifyInstance;

  beforeAll(async () => {
    app = await buildTestApp();
  });

  afterAll(async () => {
    if (app) {
      await app.close();
    }
  });

  describe('POST /api/v1/auth/register', () => {
    it('should register a new user successfully', async () => {
      const userData = createUserFixture();
      
      const response = await app.inject({
        method: 'POST',
        url: '/api/v1/auth/register',
        payload: userData,
      });

      expect(response.statusCode).toBe(201);
      const body = JSON.parse(response.payload);
      expect(body.success).toBe(true);
      expect(body.data.user.email).toBe(userData.email);
      expect(body.data.accessToken).toBeDefined();
      expect(body.data.refreshToken).toBeDefined();
    });

    it('should fail with duplicate email', async () => {
      const userData = createUserFixture();
      
      // First registration
      await app.inject({
        method: 'POST',
        url: '/api/v1/auth/register',
        payload: userData,
      });

      // Second registration with same email
      const response = await app.inject({
        method: 'POST',
        url: '/api/v1/auth/register',
        payload: userData,
      });

      expect(response.statusCode).toBe(409);
      const body = JSON.parse(response.payload);
      expect(body.success).toBe(false);
      expect(body.error.code).toBe('EMAIL_ALREADY_REGISTERED');
    });

    it('should fail with weak password', async () => {
      const userData = { email: 'test@example.com', password: '123' };
      
      const response = await app.inject({
        method: 'POST',
        url: '/api/v1/auth/register',
        payload: userData,
      });

      expect(response.statusCode).toBe(400);
    });
  });

  describe('POST /api/v1/auth/login', () => {
    it('should login successfully with valid credentials', async () => {
      const userData = createUserFixture();
      
      // Register first
      await app.inject({
        method: 'POST',
        url: '/api/v1/auth/register',
        payload: userData,
      });

      // Login
      const response = await app.inject({
        method: 'POST',
        url: '/api/v1/auth/login',
        payload: {
          email: userData.email,
          password: userData.password,
        },
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.payload);
      expect(body.data.accessToken).toBeDefined();
    });

    it('should fail with invalid password', async () => {
      const userData = createUserFixture();
      await User.create({ ...userData, isActive: true });

      const response = await app.inject({
        method: 'POST',
        url: '/api/v1/auth/login',
        payload: {
          email: userData.email,
          password: 'WrongPassword!',
        },
      });

      expect(response.statusCode).toBe(401);
    });
  });

  describe('POST /api/v1/auth/refresh', () => {
    it('should refresh tokens successfully', async () => {
      const userData = createUserFixture();
      const loginRes = await app.inject({
        method: 'POST',
        url: '/api/v1/auth/register',
        payload: userData,
      });
      const { refreshToken } = JSON.parse(loginRes.payload).data;

      const response = await app.inject({
        method: 'POST',
        url: '/api/v1/auth/refresh',
        payload: { refreshToken },
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.payload);
      expect(body.data.accessToken).toBeDefined();
      expect(body.data.refreshToken).toBeDefined();
    });

    it('should fail with invalid refresh token', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/api/v1/auth/refresh',
        payload: { refreshToken: 'invalid-token' },
      });

      expect(response.statusCode).toBe(401);
    });

    it('should detect and prevent token reuse (replay attack)', async () => {
        const userData = createUserFixture();
        const registerRes = await app.inject({
          method: 'POST',
          url: '/api/v1/auth/register',
          payload: userData,
        });
        const { refreshToken } = JSON.parse(registerRes.payload).data;
  
        // First refresh (valid)
        await app.inject({
          method: 'POST',
          url: '/api/v1/auth/refresh',
          payload: { refreshToken },
        });
  
        // Second refresh with SAME token (reuse)
        const reuseRes = await app.inject({
          method: 'POST',
          url: '/api/v1/auth/refresh',
          payload: { refreshToken },
        });
  
        expect(reuseRes.statusCode).toBe(401);
        const body = JSON.parse(reuseRes.payload);
        expect(body.error.code).toBe('REFRESH_TOKEN_REUSE_DETECTED');
      });
  });

  describe('POST /api/v1/auth/logout', () => {
    it('should logout successfully', async () => {
      const userData = createUserFixture();
      const registerRes = await app.inject({
        method: 'POST',
        url: '/api/v1/auth/register',
        payload: userData,
      });
      const { accessToken, refreshToken } = JSON.parse(registerRes.payload).data;

      const response = await app.inject({
        method: 'POST',
        url: '/api/v1/auth/logout',
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
        payload: { refreshToken },
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.payload);
      expect(body.success).toBe(true);
    });
  });
});
