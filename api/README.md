# Products API - Professional Backend

A complete REST API for managing products, built with Node.js, Express, TypeScript, and professional-grade features.

## 🚀 Features

- **TypeScript**: Full type safety and modern JavaScript features
- **RESTful API**: Standard HTTP methods for CRUD operations
- **JWT Authentication**: Secure user authentication and authorization
- **Role-based Access Control**: Admin and user roles with proper permissions
- **Input Validation**: Comprehensive request validation with express-validator
- **Error Handling**: Centralized error handling with custom error classes
- **Database ORM**: Sequelize ORM with SQLite database
- **API Documentation**: Swagger/OpenAPI documentation at `/api-docs`
- **Testing Suite**: Jest, Chai, and Supertest for comprehensive testing
- **Security**: Helmet, CORS, input sanitization, and password hashing
- **Logging**: Morgan HTTP request logging
- **Environment Configuration**: Comprehensive environment variable support
- **Code Quality**:
  - ESLint with TypeScript support
  - Prettier code formatting
  - Import sorting and validation
  - Security rules and best practices
  - Pre-commit hooks with Husky
  - Lint-staged for incremental linting

## 📦 Installation

1. **Clone the repository:**
```bash
git clone <repository-url>
cd api
```

2. **Install dependencies:**
```bash
npm install
```

3. **Set up environment variables:**
```bash
# Copy the example file and customize it
cp env.example .env

# Or use the PowerShell script
./create-env.ps1
```

4. **Configure your `.env` file:**
```bash
# Essential variables
PORT=3000
NODE_ENV=development
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production

# Database Configuration
DB_TYPE=sqlite
DB_PATH=./src/database/products.db

# See env.example for all available options
```

5. **Initialize the database:**
```bash
# Build the project first
npm run build

# Database will be automatically initialized on first run
# Includes sample users and products
```

## 🛠️ Development

### Available Scripts

```bash
# Development (with hot reload)
npm run dev

# Build TypeScript to JavaScript
npm run build

# Build and watch for changes
npm run build:watch

# Production mode
npm start

# Run tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage

# Lint code
npm run lint

# Fix linting issues
npm run lint:fix
```

### Development Workflow

1. **Start development server:**
```bash
npm run dev
```

2. **The server will start with:**
   - Auto-reload on code changes
   - Database auto-initialization with sample data
   - Swagger documentation at `/api-docs`
   - Debug logging enabled

3. **Default users created:**
   - **Admin:** `admin@example.com` / `admin123`
   - **User:** `user@example.com` / `user123`

## 🌐 API Endpoints

### Base URL: `http://localhost:3000`

### 🏥 Health & Info
- **GET** `/health` - Server health status
- **GET** `/api/info` - API information and available endpoints
- **GET** `/api-docs` - Swagger documentation (interactive)

### 🔐 Authentication
- **POST** `/api/auth/register` - Register new user
- **POST** `/api/auth/login` - User login
- **GET** `/api/auth/me` - Get current user info (requires token)
- **POST** `/api/auth/logout` - Logout user

### 🛍️ Products

#### Public Endpoints (No authentication required)
- **GET** `/api/products` - Get all products (with pagination, search, filtering)
- **GET** `/api/products/:id` - Get product by ID
- **GET** `/api/products/category/:category` - Get products by category
- **GET** `/api/products/stats` - Get product statistics

#### Protected Endpoints (Admin only)
- **POST** `/api/products` - Create new product
- **PUT** `/api/products/:id` - Update product
- **DELETE** `/api/products/:id` - Delete product

### 🔒 Authentication Required

All protected endpoints require a JWT token in the Authorization header:
```
Authorization: Bearer <your-jwt-token>
```

## 📋 Request/Response Examples


### Products

#### Get All Products (with pagination)
```bash
GET /api/products?page=1&limit=10&category=Electronics&search=phone
```

**Response:**
```json
{
  "products": [
    {
      "id": 1,
      "name": "iPhone 15 Pro",
      "price": "999.99",
      "description": "Latest iPhone with advanced features",
      "category": "Electronics",
      "image": "https://example.com/iphone.jpg",
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-01T00:00:00.000Z"
    }
  ],
  "pagination": {
    "currentPage": 1,
    "totalPages": 5,
    "totalItems": 42,
    "itemsPerPage": 10,
    "hasNextPage": true,
    "hasPrevPage": false
  }
}
```

#### Create Product (Admin only)
```bash
POST /api/products
Authorization: Bearer <admin-token>
Content-Type: application/json

{
  "name": "New Product",
  "price": 99.99,
  "description": "Product description",
  "category": "Electronics",
  "image": "https://example.com/image.jpg"
}
```

## 🧪 Testing

### Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage report
npm run test:coverage
```

### Test Structure

The project includes comprehensive tests for:
- **Health endpoints** - Basic server functionality
- **Product endpoints** - CRUD operations with authentication
- **Middleware** - Error handling, validation, authorization
- **Database models** - Sequelize model validations

### Example Test Run

```bash
$ npm test

> api@1.0.0 test
> jest

 PASS  tests/health.test.ts
 PASS  tests/products.test.ts
 PASS  tests/auth.test.ts

Test Suites: 3 passed, 3 total
Tests:       15 passed, 15 total
Snapshots:   0 total
Time:        2.845s
```

## 🏗️ Project Structure

```
api/
├── src/                           # TypeScript source files
│   ├── controllers/              # Request handlers
│   │   ├── products.ts          # Product CRUD operations
│   │   └── auth.ts              # Authentication operations
│   ├── middlewares/             # Express middlewares
│   │   ├── auth.ts              # JWT authentication & authorization
│   │   ├── validation.ts        # Input validation with express-validator
│   │   ├── errorHandler.ts      # Centralized error handling
│   │   └── swagger.ts           # Swagger documentation setup
│   ├── routes/                  # Route definitions
│   │   ├── products.ts          # Product routes with middleware
│   │   └── auth.ts              # Authentication routes
│   ├── database/                # Database related files
│   │   ├── models/              # Sequelize models
│   │   │   ├── Product.ts       # Product model
│   │   │   └── index.ts         # Model exports
│   │   ├── seeders/             # Database seeders
│   │   │   └── index.ts         # Sample data seeding
│   │   └── sequelize.ts         # Database configuration
│   ├── types/                   # TypeScript type definitions
│   │   ├── product.ts           # Product interfaces
│   │   └── auth.ts              # Authentication interfaces
│   ├── config/                  # Configuration files
│   │   └── environment.ts       # Environment variable management
│   ├── docs/                    # API documentation
│   │   └── swagger.yaml         # OpenAPI specification
│   ├── app.ts                   # Express app configuration
│   └── server.ts                # Server startup file
├── tests/                       # Test files
│   ├── setup.ts                 # Test configuration
│   ├── health.test.ts           # Health endpoint tests
│   └── products.test.ts         # Product endpoint tests
├── dist/                        # Compiled JavaScript (generated)
├── coverage/                    # Test coverage reports (generated)
├── tsconfig.json                # TypeScript configuration
├── jest.config.js               # Jest test configuration
├── package.json                 # Dependencies and scripts
├── env.example                  # Environment variables template
└── README.md                    # This documentation
```

## Type Definitions

The API uses the following TypeScript interfaces:

### Product
```typescript
interface Product {
  id: number;
  name: string;
  price: number;
  description: string;
  category: string;
  image: string;
}
```

### CreateProductRequest
```typescript
interface CreateProductRequest {
  name: string;
  price: number;
  description?: string;
  category?: string;
  image?: string;
}
```

### UpdateProductRequest
```typescript
interface UpdateProductRequest {
  name?: string;
  price?: number;
  description?: string;
  category?: string;
  image?: string;
}
```

## Error Handling

The API returns appropriate HTTP status codes:

- **200**: Success
- **201**: Created
- **400**: Bad Request (invalid input)
- **404**: Not Found
- **500**: Internal Server Error

Error responses include a descriptive message:
```json
{
  "error": "Product not found"
}
```

## Environment Variables

The application uses the following environment variables:

### Server Configuration
- `PORT`: Server port (default: 3000)
- `NODE_ENV`: Environment mode (default: development)

### Database Configuration
- `DB_TYPE`: Database type (default: json)
- `DB_PATH`: Path to the database file (default: ./src/db/products.json)

### API Configuration
- `API_PREFIX`: API route prefix (default: /api)
- `API_VERSION`: API version (default: v1)

### CORS Configuration
- `CORS_ORIGIN`: Allowed origins (default: *)
- `CORS_METHODS`: Allowed HTTP methods (default: GET,POST,PUT,DELETE,OPTIONS)
- `CORS_HEADERS`: Allowed headers (default: Content-Type,Authorization)

### Logging Configuration
- `LOG_LEVEL`: Logging level (default: info)
- `LOG_FORMAT`: Log format (default: combined)

### Creating Environment File

Create a `.env` file in the root directory:

```bash
# Example .env file
PORT=3000
NODE_ENV=development
DB_TYPE=json
DB_PATH=./src/db/products.json
API_PREFIX=/api
API_VERSION=v1
CORS_ORIGIN=*
CORS_METHODS=GET,POST,PUT,DELETE,OPTIONS
CORS_HEADERS=Content-Type,Authorization
LOG_LEVEL=info
LOG_FORMAT=combined
```

**Note**: The `.env` file should not be committed to version control. Add it to your `.gitignore` file.

## 🔍 Code Quality and Linting

### ESLint Configuration

The project uses ESLint with TypeScript support and several plugins for code quality:

```bash
# Run linting
npm run lint

# Fix auto-fixable issues
npm run lint:fix

# Check types
npm run type-check
```

### Prettier Configuration

Code formatting is handled by Prettier:

```bash
# Format all files
npm run format

# Check formatting
npm run format:check
```

### Pre-commit Hooks

Husky and lint-staged ensure code quality before commits:

- **Type checking**: Validates TypeScript types
- **Linting**: Runs ESLint on changed files
- **Formatting**: Runs Prettier on changed files
- **Tests**: Runs tests affected by changes

### VS Code Integration

The project includes VS Code settings for:

- Format on save
- ESLint auto-fix
- TypeScript integration
- Jest test runner

### Security Rules

ESLint security plugin checks for:

- SQL injection vulnerabilities
- XSS vulnerabilities
- Unsafe regular expressions
- Buffer vulnerabilities
- CSRF vulnerabilities
- Timing attacks

## 🚀 Production Deployment

### Prerequisites
- Node.js 18+ and npm
- SQLite3 (or configure different database)
- Process manager (PM2 recommended)

### Deployment Steps

1. **Build the application:**
```bash
npm run build
```

2. **Set production environment:**
```bash
NODE_ENV=production
JWT_SECRET=secure-production-secret
```

3. **Start with PM2:**
```bash
npm install -g pm2
pm2 start dist/server.js --name "products-api"
pm2 save
pm2 startup
```

### Production Considerations

- ✅ **Implemented**: JWT authentication and authorization
- ✅ **Implemented**: Input validation and sanitization
- ✅ **Implemented**: Error handling and logging
- ✅ **Implemented**: CORS configuration
- ✅ **Implemented**: Security headers (Helmet)
- 🔄 **Consider**: Rate limiting middleware
- 🔄 **Consider**: Database migration to PostgreSQL/MySQL
- 🔄 **Consider**: Redis for session storage
- 🔄 **Consider**: API versioning strategy
- 🔄 **Consider**: Load balancing with nginx

## 📈 Performance & Monitoring

### Health Monitoring
The API includes built-in health monitoring:
- **Health endpoint**: `/health` - Check server status
- **Database connectivity**: Included in health check
- **Environment info**: Available via health endpoint

### Logging
- **Development**: Detailed console logging
- **Production**: Structured logging with Morgan
- **Error tracking**: Centralized error handling

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Guidelines

- Follow TypeScript best practices
- Write tests for new features
- Update documentation for API changes
- Use conventional commit messages
- Ensure all tests pass before submitting

## 📄 License

This project is licensed under the ISC License - see the package.json file for details.

## 👥 Authors

- **Macarena Palacios** - Initial work and architecture

## 🙏 Acknowledgments

- Express.js team for the robust web framework
- Sequelize team for the excellent ORM
- Jest team for the testing framework
- All contributors to the open-source packages used
