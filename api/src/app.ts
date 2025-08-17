import express, { Application } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';

import config, { validateConfig } from './config/environment';
import { setupSwagger } from './middlewares/swagger';
import { globalErrorHandler, handleNotFound } from './middlewares/errorHandler';
import { sanitizeInput } from './middlewares/validation';


// Import routes
import productsRouter from './routes/products';
import authRouter from './routes/auth';

// Validate environment configuration
if (process.env.NODE_ENV !== 'test') {
  validateConfig();
}

const app = express();

// Security middleware
app.use(helmet());
app.use(cors({
  origin: config.cors.origin,
  methods: config.cors.methods.split(','),
  allowedHeaders: config.cors.headers.split(','),
  credentials: true
}));

// Logging middleware (skip in test environment)
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan(config.logging.format));
}

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Input sanitization
app.use(sanitizeInput);

// Setup Swagger documentation (skip in test environment)
if (process.env.NODE_ENV !== 'test') {
  setupSwagger(app);
}

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    message: 'Server is running',
    environment: config.nodeEnv,
    version: config.api.version,
    database: {
      type: config.database.type,
      connected: true
    },
    timestamp: new Date().toISOString()
  });
});

// API info endpoint
app.get(`${config.api.prefix}/info`, (req, res) => {
  res.status(200).json({
    name: 'Products API',
    version: config.api.version,
    environment: config.nodeEnv,
    endpoints: {
      health: '/health',
      products: `${config.api.prefix}/products`,
      auth: `${config.api.prefix}/auth`,
      info: `${config.api.prefix}/info`,
      docs: '/api-docs'
    }
  });
});

// API Routes
app.use(`${config.api.prefix}/products`, productsRouter);
app.use(`${config.api.prefix}/auth`, authRouter);

// Handle unmatched routes
app.use('*', handleNotFound);

// Global error handler (must be last)
app.use(globalErrorHandler);

export default app;
