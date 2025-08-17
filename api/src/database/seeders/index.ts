import { Product } from '../models';
import fs from 'fs';
import path from 'path';


// Seed products
export const seedProducts = async (): Promise<void> => {
  try {
    const existingProducts = await Product.count();
    
    if (existingProducts === 0) {
      // Try to load from existing JSON file first
      const jsonPath = path.join(__dirname, '../../db/products.json');
      let products = [];

      if (fs.existsSync(jsonPath)) {
        const jsonData = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
        products = jsonData.products || [];
        console.log(`📦 Loading ${products.length} products from JSON file`);
      }

      // If no products from JSON, create default ones
      if (products.length === 0) {
        products = [
          {
            name: 'iPhone 15 Pro',
            price: 999.99,
            description: 'Latest iPhone with advanced camera and A17 chip',
            category: 'Electronics',
            image: 'https://via.placeholder.com/300x300?text=iPhone+15+Pro'
          },
          {
            name: 'MacBook Air M2',
            price: 1299.99,
            description: 'Powerful laptop with M2 chip and long battery life',
            category: 'Electronics',
            image: 'https://via.placeholder.com/300x300?text=MacBook+Air'
          },
          {
            name: 'Nike Air Max 270',
            price: 150.00,
            description: 'Comfortable running shoes with Max Air unit',
            category: 'Footwear',
            image: 'https://via.placeholder.com/300x300?text=Nike+Air+Max'
          },
          {
            name: 'Levi\'s 501 Jeans',
            price: 79.99,
            description: 'Classic straight-fit jeans in original blue',
            category: 'Clothing',
            image: 'https://via.placeholder.com/300x300?text=Levis+Jeans'
          },
          {
            name: 'Samsung Galaxy S24',
            price: 899.99,
            description: 'Android smartphone with advanced AI features',
            category: 'Electronics',
            image: 'https://via.placeholder.com/300x300?text=Galaxy+S24'
          }
        ];
      }

      // Remove id field if present (let database auto-generate)
      const productsToSeed = products.map(({ id, ...product }: any) => product);

      await Product.bulkCreate(productsToSeed);
      console.log(`🛍️ ${productsToSeed.length} products seeded successfully`);
    } else {
      console.log('🛍️ Products already exist, skipping seed');
    }
  } catch (error) {
    console.error('❌ Error seeding products:', error);
    throw error;
  }
};

// Run all seeders
export const runSeeders = async (): Promise<void> => {
  try {
    console.log('🌱 Starting database seeding...');
    
    await seedProducts();
    
    console.log('✅ Database seeding completed successfully');
  } catch (error) {
    console.error('❌ Database seeding failed:', error);
    throw error;
  }
};

export default {
  seedProducts,
  runSeeders
};
