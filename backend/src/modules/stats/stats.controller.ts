import { Product } from '../products/product.model.js';
import { Category } from '../categories/category.model.js';
import { User } from '../auth/user.model.js';
import { buildSuccessResponse } from '../../shared/utils/responseBuilder.js';

export const getDashboardStats = async () => {
  const [productCount, categoryCount, userCount] = await Promise.all([
    Product.countDocuments(),
    Category.countDocuments(),
    User.countDocuments()
  ]);

  // Mock revenue for now as we don't have an Orders module
  const totalRevenue = 128430; 

  return buildSuccessResponse({
    totalRevenue,
    activeProducts: productCount,
    totalCategories: categoryCount,
    registeredUsers: userCount
  });
};
