import { sequelize } from '../src/database/models';

// Test database setup
beforeAll(async () => {
  // Set test environment
  process.env.NODE_ENV = 'test';
  process.env.JWT_SECRET = 'test-jwt-secret';
  
  // Use in-memory database for testing
  try {
    await sequelize.sync({ force: true });
    console.log('🧪 Test database initialized');
  } catch (error) {
    console.error('❌ Test database setup failed:', error);
    throw error;
  }
});

// Clean up after all tests
afterAll(async () => {
  try {
    await sequelize.close();
    console.log('🧪 Test database connection closed');
  } catch (error) {
    console.error('❌ Error closing test database:', error);
  }
});

// Clean database before each test
beforeEach(async () => {
  try {
    // Clear all tables
    await sequelize.truncate({ cascade: true, force: true });
  } catch (error) {
    console.error('❌ Error cleaning test database:', error);
  }
});

// Global test timeout
jest.setTimeout(10000);
