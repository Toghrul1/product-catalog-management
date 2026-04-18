import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { buildTestApp } from '../../tests/helpers/testApp.js';
import { createAdminFixture } from '../../tests/helpers/fixtures.js';
import type { FastifyInstance } from 'fastify';

describe('Product Module Integration Tests', () => {
  let app: FastifyInstance;
  let adminToken: string;
  let categoryId: string;
  let createdProductId: string;

  beforeAll(async () => {
    app = await buildTestApp();

    const adminRes = await app.inject({
      method: 'POST',
      url: '/api/v1/auth/register',
      payload: createAdminFixture(),
    });
    adminToken = JSON.parse(adminRes.payload).data.accessToken;

    const catRes = await app.inject({
      method: 'POST',
      url: '/api/v1/categories',
      headers: { Authorization: `Bearer ${adminToken}` },
      payload: { name: 'Electronics' },
    });
    categoryId = JSON.parse(catRes.payload).data._id;
  });

  afterAll(async () => {
    if (app) await app.close();
  });

  describe('Product Lifecycle & Facet Search', () => {
    it('should create a product attached to a category', async () => {
      const payload = {
        name: 'Gaming Laptop',
        sku: 'LAP-001',
        description: 'High performance gaming laptop',
        price: 1500,
        stock: 50,
        categories: [categoryId],
        attributes: [{ name: 'color', value: 'black' }, { name: 'ram', value: '16GB' }],
      };

      const res = await app.inject({
        method: 'POST',
        url: '/api/v1/products',
        headers: { Authorization: `Bearer ${adminToken}` },
        payload,
      });

      expect(res.statusCode).toBe(201);
      const data = JSON.parse(res.payload).data;
      expect(data.name).toBe(payload.name);
      expect(data.slug).toBe('gaming-laptop');
      expect(data.categories).toContain(categoryId);
      expect(data.attributes.length).toBe(2);
      createdProductId = data._id;
    });

    it('should prevent missing required fields', async () => {
      const res = await app.inject({
        method: 'POST',
        url: '/api/v1/products',
        headers: { Authorization: `Bearer ${adminToken}` },
        payload: { name: 'Incomplete Product' },
      });
      // validation from AJV drops it before reaching logic
      expect(res.statusCode).toBe(400);
    });

    it('should fetch product by identifier (slug)', async () => {
      const res = await app.inject({
        method: 'GET',
        url: '/api/v1/products/gaming-laptop',
      });
      expect(res.statusCode).toBe(200);
      expect(JSON.parse(res.payload).data.sku).toBe('LAP-001');
    });

    it('should query products by facet criteria (attributes & price)', async () => {
      // Create another product for variance
      await app.inject({
        method: 'POST',
        url: '/api/v1/products',
        headers: { Authorization: `Bearer ${adminToken}` },
        payload: {
          name: 'Budget Laptop', sku: 'LAP-002', description: 'Basic laptop',
          price: 500, stock: 10,
          categories: [categoryId],
          attributes: [{ name: 'color', value: 'silver' }, { name: 'ram', value: '8GB' }]
        },
      });

      // Filter by color=black
      const facetRes = await app.inject({
        method: 'GET',
        url: '/api/v1/products?attr.color=black&minPrice=1000',
      });

      const body = JSON.parse(facetRes.payload);
      expect(body.data.length).toBe(1);
      expect(body.data[0].name).toBe('Gaming Laptop');
      expect(body.meta.pagination.total).toBe(1);
    });

    it('should soft delete product', async () => {
      const res = await app.inject({
        method: 'DELETE',
        url: `/api/v1/products/${createdProductId}`,
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      expect(res.statusCode).toBe(204);

      // Verify it doesn't appear in public listing
      const listRes = await app.inject({ method: 'GET', url: '/api/v1/products' });
      const products = JSON.parse(listRes.payload).data;
      expect(products.find((p: any) => p._id === createdProductId)).toBeUndefined();
    });
  });
});
