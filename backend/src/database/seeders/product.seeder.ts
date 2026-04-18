import dotenv from 'dotenv';
import { Product } from '../../modules/products/product.model.js';
import { Category } from '../../modules/categories/category.model.js';
import { connectDatabase } from '../../config/database.js';
import { config } from '../../config/index.js';

dotenv.config();

const seedProducts = async () => {
  try {
    await connectDatabase(config.db.uri);
    
    // Clear existing
    await Product.deleteMany({});
    await Category.deleteMany({});

    // Create Categories
    const electronics = await Category.create({ name: 'Electronics', slug: 'electronics' });
    const audio = await Category.create({ name: 'Audio', slug: 'audio' });
    const accessories = await Category.create({ name: 'Accessories', slug: 'accessories' });

    // Create Products
    const sampleProducts = [
      {
        name: 'MacBook Pro 16"',
        sku: 'MBP-16-M3',
        category: electronics._id,
        price: 2499.99,
        stock: 15,
        status: 'In Stock'
      },
      {
        name: 'Sony WH-1000XM5',
        sku: 'SONY-XM5-B',
        category: audio._id,
        price: 349.99,
        stock: 42,
        status: 'In Stock'
      },
      {
        name: 'Magic Mouse',
        sku: 'AAPL-MM-2',
        category: accessories._id,
        price: 79.00,
        stock: 120,
        status: 'In Stock'
      },
      {
        name: 'Dell UltraSharp 32"',
        sku: 'DELL-U32',
        category: electronics._id,
        price: 899.99,
        stock: 5,
        status: 'Low Stock'
      }
    ];

    await Product.insertMany(sampleProducts);

    console.log('✅ Catalog seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  }
};

seedProducts();
