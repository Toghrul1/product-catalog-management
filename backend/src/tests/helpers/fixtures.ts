import { faker } from '@faker-js/faker';
import type { Types } from 'mongoose';

/**
 * Shared test fixtures for consistent test data generation.
 */

/** Valid user registration payload */
export function createUserFixture(overrides: Record<string, unknown> = {}): {
  email: string;
  password: string;
  role: 'admin' | 'user';
} {
  return {
    email: faker.internet.email().toLowerCase(),
    password: 'SecureP@ssw0rd123!',
    role: 'user' as const,
    ...overrides,
  };
}

/** Valid admin user fixture */
export function createAdminFixture(overrides: Record<string, unknown> = {}): {
  email: string;
  password: string;
  role: 'admin' | 'user';
} {
  return createUserFixture({ role: 'admin' as const, ...overrides });
}

/** Valid category creation payload */
export function createCategoryFixture(
  overrides: Record<string, unknown> = {}
): {
  name: string;
  description: string;
} {
  return {
    name: faker.commerce.department(),
    description: faker.commerce.productDescription().slice(0, 500),
    ...overrides,
  };
}

/** Valid product creation payload */
export function createProductFixture(
  categoryId: string | Types.ObjectId,
  overrides: Record<string, unknown> = {}
): {
  name: string;
  description: string;
  sku: string;
  price: number;
  category: string | Types.ObjectId;
  status: string;
  tags: string[];
  stock: { quantity: number; reserved: number; threshold: number };
  images: { url: string; alt: string; isPrimary: boolean }[];
} {
  return {
    name: faker.commerce.productName(),
    description: faker.commerce.productDescription().slice(0, 2000),
    sku: faker.string.alphanumeric(10).toUpperCase(),
    price: parseFloat(faker.commerce.price({ min: 1, max: 999 })),
    category: categoryId,
    status: 'active',
    tags: [faker.commerce.productAdjective(), faker.commerce.productMaterial()],
    stock: {
      quantity: faker.number.int({ min: 0, max: 1000 }),
      reserved: 0,
      threshold: 10,
    },
    images: [
      {
        url: `https://images.example.com/${faker.string.uuid()}.jpg`,
        alt: faker.commerce.productName(),
        isPrimary: true,
      },
    ],
    ...overrides,
  };
}
