import app from './app';
import config from './config/environment';
import { connectDatabase } from './database/sequelize';
import { runSeeders } from './database/seeders';

// Initialize database and start server
const startServer = async (): Promise<void> => {
  try {
    // Connect to database
    await connectDatabase();
    
    // Run seeders in development
    if (config.nodeEnv === 'development') {
      await runSeeders();
    }
    
    // Start server
    app.listen(config.port, () => {
      console.log(`🚀 Server is running on port ${config.port}`);
      console.log(`📊 Environment: ${config.nodeEnv}`);
      console.log(`🏥 Health check: http://localhost:${config.port}/health`);
      console.log(`📋 API info: http://localhost:${config.port}${config.api.prefix}/info`);
      console.log(`🛍️  Products API: http://localhost:${config.port}${config.api.prefix}/products`);
      console.log(`🔐 Auth API: http://localhost:${config.port}${config.api.prefix}/auth`);
      console.log(`📚 API Docs: http://localhost:${config.port}/api-docs`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

// Handle graceful shutdown
process.on('SIGTERM', () => {
  console.log('🛑 SIGTERM received, shutting down gracefully');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('🛑 SIGINT received, shutting down gracefully');
  process.exit(0);
});

// Start the server
if (require.main === module) {
  startServer();
}

export default app;
