import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { buildTestApp } from '../../tests/helpers/testApp.js';
import { createAdminFixture, createCategoryFixture, createUserFixture } from '../../tests/helpers/fixtures.js';
import type { FastifyInstance } from 'fastify';

describe('Category Module Integration Tests', () => {
  let app: FastifyInstance;
  let adminToken: string;
  let userToken: string;

  beforeAll(async () => {
    app = await buildTestApp();

    // Setup Admin
    const adminRes = await app.inject({
      method: 'POST',
      url: '/api/v1/auth/register',
      payload: createAdminFixture(),
    });
    adminToken = JSON.parse(adminRes.payload).data.accessToken;

    // Setup Normal User
    const userRes = await app.inject({
      method: 'POST',
      url: '/api/v1/auth/register',
      payload: createUserFixture(),
    });
    userToken = JSON.parse(userRes.payload).data.accessToken;
  });

  afterAll(async () => {
    if (app) await app.close();
  });

  describe('POST /api/v1/categories (Admin)', () => {
    it('should create a category as admin', async () => {
      const payload = createCategoryFixture();
      const res = await app.inject({
        method: 'POST',
        url: '/api/v1/categories',
        headers: { Authorization: `Bearer ${adminToken}` },
        payload,
      });

      expect(res.statusCode).toBe(201);
      const data = JSON.parse(res.payload).data;
      expect(data.name).toBe(payload.name);
      expect(data.slug).toBeDefined(); // Auto-generated
    });

    it('should prohibit creation by normal user', async () => {
      const payload = createCategoryFixture();
      const res = await app.inject({
        method: 'POST',
        url: '/api/v1/categories',
        headers: { Authorization: `Bearer ${userToken}` },
        payload,
      });

      expect(res.statusCode).toBe(403);
    });

    it('should prevent duplicate category names', async () => {
      const payload = createCategoryFixture({ name: 'Unique Category 1' });
      
      await app.inject({
        method: 'POST',
        url: '/api/v1/categories',
        headers: { Authorization: `Bearer ${adminToken}` },
        payload,
      });

      const res = await app.inject({
        method: 'POST',
        url: '/api/v1/categories',
        headers: { Authorization: `Bearer ${adminToken}` },
        payload,
      });

      expect(res.statusCode).toBe(409);
    });
  });

  describe('GET /api/v1/categories (Public)', () => {
    it('should list active categories', async () => {
      const res = await app.inject({
        method: 'GET',
        url: '/api/v1/categories',
      });

      expect(res.statusCode).toBe(200);
      const body = JSON.parse(res.payload);
      expect(Array.isArray(body.data)).toBe(true);
    });
  });

  describe('PATCH /api/v1/categories/:id', () => {
    it('should update a category name and re-generate slug', async () => {
      const createRes = await app.inject({
        method: 'POST',
        url: '/api/v1/categories',
        headers: { Authorization: `Bearer ${adminToken}` },
        payload: createCategoryFixture({ name: 'Old Name' }),
      });
      const catId = JSON.parse(createRes.payload).data._id;

      const res = await app.inject({
        method: 'PATCH',
        url: `/api/v1/categories/${catId}`,
        headers: { Authorization: `Bearer ${adminToken}` },
        payload: { name: 'New Name Edited' },
      });

      expect(res.statusCode).toBe(200);
      const data = JSON.parse(res.payload).data;
      expect(data.name).toBe('New Name Edited');
      expect(data.slug).toBe('new-name-edited');
    });
  });

  describe('DELETE /api/v1/categories/:id', () => {
    it('should soft-delete a category', async () => {
      const createRes = await app.inject({
        method: 'POST',
        url: '/api/v1/categories',
        headers: { Authorization: `Bearer ${adminToken}` },
        payload: createCategoryFixture(),
      });
      const catId = JSON.parse(createRes.payload).data._id;

      const res = await app.inject({
        method: 'DELETE',
        url: `/api/v1/categories/${catId}`,
        headers: { Authorization: `Bearer ${adminToken}` },
      });

      expect(res.statusCode).toBe(204);

      // Verify it's no longer in the active list
      const listRes = await app.inject({
        method: 'GET',
        url: '/api/v1/categories',
      });
      const activeIds = JSON.parse(listRes.payload).data.map((c: any) => c._id);
      expect(activeIds).not.toContain(catId);
    });
  });
});
