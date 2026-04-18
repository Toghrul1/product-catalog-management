import { Product, type IProduct } from './product.model.js';
import type { Types, PipelineStage } from 'mongoose';
import type { ProductQueryFilters } from './product.zod.js';

export const productRepository = {
  async findById(id: string | Types.ObjectId): Promise<IProduct | null> {
    return Product.findById(id).lean();
  },

  async findByIdentifier(identifier: string): Promise<IProduct | null> {
    const isObjectId = /^[0-9a-fA-F]{24}$/.test(identifier);
    const query = isObjectId ? { _id: identifier } : { slug: identifier };
    return Product.findOne(query).lean();
  },

  async findBySku(sku: string): Promise<IProduct | null> {
    return Product.findOne({ sku }).lean();
  },

  async countByCategoryId(categoryId: string | Types.ObjectId): Promise<number> {
    return Product.countDocuments({ categories: categoryId, isActive: true });
  },

  /**
   * Complex query execution using Mongoose aggregate matching.
   */
  async findWithFilters(filters: ProductQueryFilters): Promise<{ products: IProduct[]; total: number }> {
    const matchStage: Record<string, any> = { isActive: true };

    // 1. Full-text search
    if (filters.search) {
      matchStage.$text = { $search: filters.search };
    }

    // 2. Category filtering
    if (filters.category) {
      matchStage.categories = new mongoose.Types.ObjectId(filters.category);
    }

    // 3. Price boundary conditions
    if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
      matchStage.price = {};
      if (filters.minPrice !== undefined) matchStage.price.$gte = filters.minPrice;
      if (filters.maxPrice !== undefined) matchStage.price.$lte = filters.maxPrice;
    }

    // 4. Stock conditions
    if (filters.inStock !== undefined) {
      matchStage.stock = filters.inStock ? { $gt: 0 } : 0;
    }

    // 5. Dynamic attributes facet filtering
    if (filters.attributes && Object.keys(filters.attributes).length > 0) {
      matchStage.$and = matchStage.$and || [];
      for (const [key, value] of Object.entries(filters.attributes)) {
        matchStage.$and.push({
          attributes: { $elemMatch: { name: key, value: value } },
        });
      }
    }

    // Sort specification
    let sortStage: Record<string, 1 | -1> = { createdAt: -1 }; // default: newest
    if (filters.sortBy) {
      switch (filters.sortBy) {
        case 'price_asc': sortStage = { price: 1, createdAt: -1 }; break;
        case 'price_desc': sortStage = { price: -1, createdAt: -1 }; break;
        case 'name_asc': sortStage = { name: 1, createdAt: -1 }; break;
        case 'newest': sortStage = { createdAt: -1 }; break;
      }
    }
    // Boost text search matches if search is present
    if (filters.search) {
      sortStage = { score: { $meta: 'textScore' } as any, ...sortStage };
    }

    const skip = (filters.page - 1) * filters.limit;

    // Use aggregation facet to get both total counts and pagination in 1 query
    const pipeline: PipelineStage[] = [
      { $match: matchStage },
      { $sort: sortStage },
      {
        $facet: {
          metadata: [{ $count: 'total' }],
          data: [{ $skip: skip }, { $limit: filters.limit }],
        },
      },
    ];

    const [result] = await Product.aggregate(pipeline);
    
    const total = result.metadata[0]?.total || 0;
    const products = result.data;

    return { products, total };
  },
};
// Quick Fix for mongoose typing inside repo.
import mongoose from 'mongoose';
