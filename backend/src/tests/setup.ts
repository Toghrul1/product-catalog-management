import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import { beforeAll, afterAll, afterEach } from 'vitest';

let mongoServer: MongoMemoryServer;

/**
 * Global test setup using MongoDB Memory Server.
 *
 * - Starts an in-memory MongoDB instance before all tests
 * - Connects Mongoose to the in-memory instance
 * - Clears all collections after each test suite
 * - Disconnects and stops the server after all tests
 */
beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create({
    instance: {
      dbName: 'jest',
    },
    binary: {
      version: '6.0.11',
    }
  });
  const uri = mongoServer.getUri();

  await mongoose.connect(uri);
});

afterAll(async () => {
  // Clear all collections after test file
  const collections = mongoose.connection.collections;
  for (const key of Object.keys(collections)) {
    const collection = collections[key];
    if (collection) {
      await collection.deleteMany({});
    }
  }

  await mongoose.disconnect();
  if (mongoServer) {
    await mongoServer.stop();
  }
});
