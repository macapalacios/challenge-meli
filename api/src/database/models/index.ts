import sequelize from '../sequelize';
import Product from './Product';

// Export models
export { Product };

// Export sequelize instance
export { sequelize };

// Model associations (if any)
// Example: User.hasMany(Product, { foreignKey: 'userId', as: 'products' });

// Initialize all models
export const initializeModels = async (): Promise<void> => {
  try {
    // Sync all models
    await sequelize.sync({ alter: process.env.NODE_ENV === 'development' });
    console.log('📊 All models synchronized successfully');
  } catch (error) {
    console.error('❌ Error synchronizing models:', error);
    throw error;
  }
};

export default {
  sequelize,
  Product,
  initializeModels
};
