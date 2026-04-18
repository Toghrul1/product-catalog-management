import { Category, type ICategory } from './category.model.js';
import type { Types } from 'mongoose';

/**
 * Category Repository
 * Handles direct database interactions for categories.
 */

// We don't export a class to follow pure functional repository pattern
export const categoryRepository = {
  async findById(id: string | Types.ObjectId): Promise<ICategory | null> {
    return Category.findById(id).lean();
  },

  async findBySlug(slug: string): Promise<ICategory | null> {
    return Category.findOne({ slug }).lean();
  },

  async findAllActive(): Promise<ICategory[]> {
    return Category.find({ isActive: true }).lean();
  },

  async hasChildren(parentId: string | Types.ObjectId): Promise<boolean> {
    const count = await Category.countDocuments({
      parentCategory: parentId,
      isActive: true,
    });
    return count > 0;
  },

  async checkExists(id: string | Types.ObjectId): Promise<boolean> {
    const count = await Category.countDocuments({ _id: id });
    return count > 0;
  },
};
