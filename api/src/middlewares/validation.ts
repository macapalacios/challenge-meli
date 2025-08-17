import { Request, Response, NextFunction } from 'express';
import { body, param, query, validationResult, ValidationChain } from 'express-validator';
import { ValidationErrorClass } from './errorHandler';

// ====================
// SANITIZACIÓN GLOBAL
// ====================

/**
 * Middleware de sanitización que se ejecuta ANTES de cualquier validación
 * Protege contra: XSS, SQL Injection, Prototype Pollution, Code Injection
 */
export const globalSanitizer = (req: Request, res: Response, next: NextFunction): void => {
  // Palabras y patrones peligrosos
  const dangerousPatterns = [
    // Prototype pollution
    '__proto__', 'constructor', 'prototype',
    // Script injection
    '<script', '</script>', 'javascript:', 'data:text/html',
    // SQL injection básico
    'DROP TABLE', 'DELETE FROM', 'INSERT INTO', 'UPDATE SET',
    'UNION SELECT', '--', ';--', '/*', '*/',
    // Command injection
    '$(', '`', '&&', '||', ';', '|'
  ];

  /**
   * Sanitiza recursivamente cualquier objeto
   */
  const sanitizeValue = (value: any): any => {
    if (value === null || value === undefined) {
      return value;
    }

    if (typeof value === 'string') {
      let sanitized = value;
      
      // Escapar caracteres HTML peligrosos
      sanitized = sanitized
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#x27;')
        .replace(/\//g, '&#x2F;');

      // Remover patrones peligrosos (case insensitive)
      dangerousPatterns.forEach(pattern => {
        const regex = new RegExp(pattern.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
        sanitized = sanitized.replace(regex, '');
      });

      // Limitar longitud para prevenir ataques de buffer overflow
      if (sanitized.length > 10000) {
        sanitized = sanitized.substring(0, 10000);
      }

      return sanitized.trim();
    }

    if (typeof value === 'number') {
      // Validar que sea un número válido y no infinito
      if (!isFinite(value) || isNaN(value)) {
        return 0;
      }
      // Limitar rangos extremos
      if (value > Number.MAX_SAFE_INTEGER) return Number.MAX_SAFE_INTEGER;
      if (value < Number.MIN_SAFE_INTEGER) return Number.MIN_SAFE_INTEGER;
      return value;
    }

    if (typeof value === 'boolean') {
      return value;
    }

    if (Array.isArray(value)) {
      // Limitar tamaño de arrays para prevenir ataques DoS
      if (value.length > 1000) {
        value = value.slice(0, 1000);
      }
      return value.map(sanitizeValue);
    }

    if (typeof value === 'object') {
      const sanitized: any = {};
      
      // Prevenir prototype pollution
      if (value.constructor !== Object) {
        return {};
      }

      Object.keys(value).forEach(key => {
        // Sanitizar la clave también
        const sanitizedKey = sanitizeValue(key);
        
        // Ignorar claves peligrosas
        if (dangerousPatterns.some(pattern => 
          sanitizedKey.toLowerCase().includes(pattern.toLowerCase())
        )) {
          return;
        }

        // Limitar profundidad de objetos anidados
        if (typeof value[key] === 'object' && value[key] !== null) {
          const depth = JSON.stringify(value[key]).split('{').length - 1;
          if (depth > 10) {
            return;
          }
        }

        sanitized[sanitizedKey] = sanitizeValue(value[key]);
      });

      return sanitized;
    }

    return value;
  };

  // Aplicar sanitización a todas las fuentes de entrada
  if (req.body) {
    req.body = sanitizeValue(req.body);
  }
  
  if (req.query) {
    req.query = sanitizeValue(req.query);
  }
  
  if (req.params) {
    req.params = sanitizeValue(req.params);
  }

  // Sanitizar headers críticos
  if (req.headers) {
    const criticalHeaders = ['authorization', 'content-type', 'user-agent', 'referer'];
    criticalHeaders.forEach(header => {
      if (req.headers[header] && typeof req.headers[header] === 'string') {
        req.headers[header] = sanitizeValue(req.headers[header]);
      }
    });
  }

  next();
};

// ====================
// MANEJO DE ERRORES DE VALIDACIÓN
// ====================

export const handleValidationErrors = (req: Request, res: Response, next: NextFunction): void => {
  const errors = validationResult(req);
  
  if (!errors.isEmpty()) {
    const validationError = new ValidationErrorClass(
      'Validation failed - Invalid input parameters',
      errors.array()
    );
    return next(validationError);
  }
  
  next();
};

// ====================
// FACTORY DE VALIDACIONES
// ====================

export const createValidation = (validations: ValidationChain[]) => {
  return [globalSanitizer, ...validations, handleValidationErrors];
};

// ====================
// VALIDACIONES ESPECÍFICAS POR ENDPOINT
// ====================

// GET /api/products?page=1&limit=10&category=electronics&search=phone
export const validateProductsQuery = createValidation([
  query('page')
    .optional()
    .isInt({ min: 1, max: 1000 })
    .withMessage('Page must be between 1 and 1000')
    .toInt(),
  
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100')
    .toInt(),
  
  query('category')
    .optional()
    .isLength({ min: 1, max: 50 })
    .withMessage('Category must be between 1 and 50 characters')
    .matches(/^[a-zA-Z0-9\s\-_]+$/)
    .withMessage('Category contains invalid characters'),
  
  query('search')
    .optional()
    .isLength({ min: 1, max: 100 })
    .withMessage('Search term must be between 1 and 100 characters')
    .matches(/^[a-zA-Z0-9\s\-_\.]+$/)
    .withMessage('Search term contains invalid characters')
]);

// GET /api/products/:id
export const validateProductId = createValidation([
  param('id')
    .isInt({ min: 1, max: 2147483647 })
    .withMessage('Product ID must be a valid positive integer')
    .toInt()
]);

// GET /api/products/category/:category  
export const validateCategoryParam = createValidation([
  param('category')
    .isLength({ min: 1, max: 50 })
    .withMessage('Category must be between 1 and 50 characters')
    .matches(/^[a-zA-Z0-9\s\-_]+$/)
    .withMessage('Category contains invalid characters')
    .escape() // Escapar HTML adicional
]);

// POST /api/auth/login (endpoint mockeado - no requiere parámetros reales)
export const validateAuthLoginMocked = createValidation([
  // Para endpoint mockeado, solo validamos que no haya parámetros maliciosos
  // No requerimos email/password ya que la respuesta está hardcodeada
]);

// POST /api/auth/login (para implementación real futura)
export const validateAuthLoginReal = createValidation([
  body('email')
    .notEmpty()
    .withMessage('Email is required')
    .isEmail()
    .withMessage('Must be a valid email address')
    .normalizeEmail()
    .isLength({ max: 255 })
    .withMessage('Email too long'),
  
  body('password')
    .notEmpty()
    .withMessage('Password is required')
    .isLength({ min: 6, max: 255 })
    .withMessage('Password must be between 6 and 255 characters')
]);


// ====================
// VALIDACIÓN DE HEADERS DE AUTENTICACIÓN
// ====================

export const validateAuthHeader = (req: Request, res: Response, next: NextFunction): void => {
  const authHeader = req.headers.authorization;
  
  if (authHeader) {
    // Validar formato Bearer token
    if (!authHeader.startsWith('Bearer ')) {
      res.status(401).json({
        status: 'error',
        error: 'Invalid authorization header format. Use: Bearer <token>'
      });
      return;
    }
    
    const token = authHeader.substring(7);
    
    // Validar longitud y formato básico del token
    if (!token || token.length < 10 || token.length > 1000) {
      res.status(401).json({
        status: 'error',
        error: 'Invalid token format'
      });
      return;
    }
    
    // Validar que solo contenga caracteres válidos para JWT
    if (!/^[A-Za-z0-9\-_\.]+$/.test(token)) {
      res.status(401).json({
        status: 'error',
        error: 'Token contains invalid characters'
      });
      return;
    }
  }
  
  next();
};

// ====================
// EXPORTS COMPATIBLES CON EL CÓDIGO EXISTENTE
// ====================

export const productValidation = {
  query: validateProductsQuery,
  getById: validateProductId,

};

export const authValidation = {
  loginMocked: validateAuthLoginMocked,
  loginReal: validateAuthLoginReal,
  header: validateAuthHeader
};

// Middleware de sanitización como export individual para usar en app.ts
export const sanitizeInput = globalSanitizer;

// Export por defecto para mantener compatibilidad
export default {
  productValidation,
  authValidation,
  validateProductsQuery,
  validateProductId,
  validateCategoryParam,
  validateAuthLoginMocked,
  validateAuthLoginReal,
  validateAuthHeader,
  globalSanitizer,
  sanitizeInput,
  handleValidationErrors,
  createValidation
};