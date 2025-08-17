import dotenv from 'dotenv';
import path from 'path';

// Load environment variables
dotenv.config();

/**
 * Environment Configuration Interface
 * 
 * @description Define la estructura de configuración del entorno
 *              Sincronizado con env.example file
 * 
 * @interface EnvironmentConfig
 */
export interface EnvironmentConfig {
  // Server Configuration
  port: number;
  nodeEnv: string;
  
  // Database Configuration
  database: {
    type: string;
    path: string;
  };
  
  // JWT Authentication Configuration
  jwt: {
    secret: string;
    expiresIn: string;
  };
  
  // API Configuration
  api: {
    prefix: string;
    version: string;
  };
  
  // CORS Configuration
  cors: {
    origin: string;
    methods: string;
    headers: string;
  };
  
  // Logging Configuration
  logging: {
    level: string;
    format: string;
  };
  
  // Security Configuration (Optional)
  security: {
    bcryptRounds: number;
    rateLimitWindowMs: number;
    rateLimitMaxRequests: number;
  };
  
  // Development Configuration (Optional)
  development: {
    seedDatabase: boolean;
    resetDatabase: boolean;
  };
}

/**
 * Application Configuration Object
 * 
 * @description Configuración centralizada de la aplicación basada en variables de entorno
 *              Todos los valores tienen defaults seguros para desarrollo
 * 
 * @constant {EnvironmentConfig} config
 */
const config: EnvironmentConfig = {
  // Server Configuration
  port: parseInt(process.env.PORT || '3000', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  
  // Database Configuration
  database: {
    type: process.env.DB_TYPE || 'json',
    path: process.env.DB_PATH || path.join(__dirname, '../db/products.json'),
  },
  
  // JWT Authentication Configuration
  jwt: {
    secret: process.env.JWT_SECRET || 'your-super-secret-jwt-key',
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  },
  
  // API Configuration
  api: {
    prefix: process.env.API_PREFIX || '/api',
    version: process.env.API_VERSION || 'v1',
  },
  
  // CORS Configuration
  cors: {
    origin: process.env.CORS_ORIGIN || '*',
    methods: process.env.CORS_METHODS || 'GET,POST,PUT,DELETE,OPTIONS',
    headers: process.env.CORS_HEADERS || 'Content-Type,Authorization',
  },
  
  // Logging Configuration
  logging: {
    level: process.env.LOG_LEVEL || 'info',
    format: process.env.LOG_FORMAT || 'combined',
  },
  
  // Security Configuration (Optional)
  security: {
    bcryptRounds: parseInt(process.env.BCRYPT_ROUNDS || '12', 10),
    rateLimitWindowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000', 10), // 15 minutes
    rateLimitMaxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100', 10),
  },
  
  // Development Configuration (Optional)
  development: {
    seedDatabase: process.env.SEED_DATABASE?.toLowerCase() === 'true',
    resetDatabase: process.env.RESET_DATABASE?.toLowerCase() === 'true',
  },
};

/**
 * Configuration Validation Function
 * 
 * @description Valida la configuración del entorno y emite warnings/errores apropiados
 *              Verifica variables críticas para la seguridad y funcionamiento
 * 
 * @function validateConfig
 * @throws {Error} Si hay configuraciones inválidas que impiden el funcionamiento
 * 
 * @example
 * // Ejecutar validación al inicio de la aplicación
 * validateConfig();
 */
export const validateConfig = (): void => {
  console.log('🔧 Validating environment configuration...');
  
  // Critical validations (throw errors)
  const errors: string[] = [];
  
  // Validate port
  if (isNaN(config.port) || config.port < 1 || config.port > 65535) {
    errors.push('PORT must be a valid number between 1 and 65535');
  }
  
  // Validate JWT configuration in production
  if (config.nodeEnv === 'production') {
    if (config.jwt.secret === 'your-super-secret-jwt-key') {
      errors.push('JWT_SECRET must be changed from default value in production');
    }
    
    if (config.jwt.secret.length < 32) {
      errors.push('JWT_SECRET should be at least 32 characters long for security');
    }
    
    if (config.cors.origin === '*') {
      errors.push('CORS_ORIGIN should not be wildcard (*) in production');
    }
  }
  
  if (errors.length > 0) {
    console.error('❌ Configuration errors found:');
    errors.forEach(error => console.error(`   - ${error}`));
    throw new Error('Invalid configuration. Fix the errors above and restart.');
  }
  
  // Warning validations (non-blocking)
  const warnings: string[] = [];
  
  // Check for recommended configurations
  if (config.nodeEnv === 'development' && config.jwt.secret === 'your-super-secret-jwt-key') {
    warnings.push('Using default JWT_SECRET - consider setting a custom value');
  }
  
  if (config.nodeEnv === 'production' && config.logging.level === 'debug') {
    warnings.push('LOG_LEVEL=debug not recommended for production');
  }
  
  if (config.security.bcryptRounds < 10) {
    warnings.push('BCRYPT_ROUNDS below 10 may not be secure enough');
  }
  
  if (warnings.length > 0) {
    console.warn('⚠️  Configuration warnings:');
    warnings.forEach(warning => console.warn(`   - ${warning}`));
  }
  
  // Success message with key configuration
  console.log('✅ Environment configuration loaded successfully');
  console.log(`   📊 Environment: ${config.nodeEnv}`);
  console.log(`   🚀 Server port: ${config.port}`);
  console.log(`   💾 Database: ${config.database.type} (${config.database.path})`);
  console.log(`   🔐 JWT expires in: ${config.jwt.expiresIn}`);
  console.log(`   🌐 CORS origin: ${config.cors.origin}`);
  console.log(`   📝 Log level: ${config.logging.level}`);
  
  if (config.development.seedDatabase) {
    console.log('   🌱 Database seeding: ENABLED');
  }
  
  if (config.development.resetDatabase) {
    console.log('   🔄 Database reset: ENABLED (development only)');
  }
};

export default config;
