/**
 * Product Validation Middleware
 * 
 * @description Middleware para validación dinámica de productos según categoría
 * @module middlewares/productValidation
 */

import { Request, Response, NextFunction } from 'express';
import { body, param, query, ValidationChain } from 'express-validator';
import { 
  PRODUCT_CATEGORIES,
  ProductStatus,
  AttributeDefinition
} from '../types/product';
import { createValidation } from './validation';

/**
 * Build validation chain for dynamic attributes
 * 
 * @param {string} category - Product category
 * @returns {ValidationChain[]} Array of validation chains
 */
const buildAttributeValidations = (category: string): ValidationChain[] => {
  const validations: ValidationChain[] = [];
  const categoryDef = PRODUCT_CATEGORIES[category];

  if (!categoryDef) {
    return validations;
  }

  Object.entries(categoryDef.attributes).forEach(([key, def]) => {
    const baseChain = body(`attributes.${key}`);
    
    if (def.required) {
      baseChain.notEmpty().withMessage(`${key} is required for ${category}`);
    } else {
      baseChain.optional();
    }

    validations.push(buildAttributeValidationChain(baseChain, key, def));
  });

  return validations;
};

/**
 * Build validation chain for a specific attribute
 * 
 * @param {ValidationChain} chain - Base validation chain
 * @param {string} key - Attribute key
 * @param {AttributeDefinition} def - Attribute definition
 * @returns {ValidationChain} Complete validation chain
 */
const buildAttributeValidationChain = (
  chain: ValidationChain,
  key: string,
  def: AttributeDefinition
): ValidationChain => {
  const validations = def.validations || {};

  switch (def.type) {
    case 'string':
      chain.isString().withMessage(`${key} must be a string`);
      
      if (validations.minLength) {
        chain.isLength({ min: validations.minLength })
          .withMessage(`${key} must be at least ${validations.minLength} characters`);
      }
      
      if (validations.maxLength) {
        chain.isLength({ max: validations.maxLength })
          .withMessage(`${key} must be at most ${validations.maxLength} characters`);
      }
      
      if (validations.pattern) {
        chain.matches(new RegExp(validations.pattern))
          .withMessage(`${key} has invalid format`);
      }
      
      if (validations.enum) {
        chain.isIn(validations.enum)
          .withMessage(`${key} must be one of: ${validations.enum.join(', ')}`);
      }
      break;

    case 'number':
      chain.isNumeric().withMessage(`${key} must be a number`);
      
      if (validations.min !== undefined) {
        chain.isFloat({ min: validations.min })
          .withMessage(`${key} must be at least ${validations.min}`);
      }
      
      if (validations.max !== undefined) {
        chain.isFloat({ max: validations.max })
          .withMessage(`${key} must be at most ${validations.max}`);
      }
      break;

    case 'boolean':
      chain.isBoolean().withMessage(`${key} must be a boolean`);
      break;

    case 'array':
      chain.isArray().withMessage(`${key} must be an array`);
      
      if (validations.items) {
        chain.custom((value: unknown[]) => {
          if (!Array.isArray(value)) return true;
          return value.every(item => {
            try {
              validateValue(item, validations.items as AttributeDefinition);
              return true;
            } catch (error) {
              throw new Error(`Invalid item in ${key}: ${error.message}`);
            }
          });
        });
      }
      break;

    case 'object':
      chain.isObject().withMessage(`${key} must be an object`);
      
      if (validations.properties) {
        chain.custom((value: Record<string, unknown>) => {
          if (typeof value !== 'object' || value === null) return true;
          
          Object.entries(validations.properties as Record<string, AttributeDefinition>)
            .forEach(([propKey, propDef]) => {
              const propValue = value[propKey];
              if (propDef.required && propValue === undefined) {
                throw new Error(`${key}.${propKey} is required`);
              }
              if (propValue !== undefined) {
                try {
                  validateValue(propValue, propDef);
                } catch (error) {
                  throw new Error(`Invalid ${key}.${propKey}: ${error.message}`);
                }
              }
            });
          return true;
        });
      }
      break;

    case 'date':
      chain.isISO8601().withMessage(`${key} must be a valid date`);
      break;
  }

  return chain;
};

/**
 * Validate a single value against its definition
 * 
 * @param {unknown} value - Value to validate
 * @param {AttributeDefinition} def - Attribute definition
 * @throws {Error} If validation fails
 */
const validateValue = (value: unknown, def: AttributeDefinition): void => {
  const validations = def.validations || {};

  switch (def.type) {
    case 'string':
      if (typeof value !== 'string') {
        throw new Error('must be a string');
      }
      if (validations.minLength && value.length < validations.minLength) {
        throw new Error(`must be at least ${validations.minLength} characters`);
      }
      if (validations.maxLength && value.length > validations.maxLength) {
        throw new Error(`must be at most ${validations.maxLength} characters`);
      }
      if (validations.pattern && !new RegExp(validations.pattern).test(value)) {
        throw new Error('has invalid format');
      }
      if (validations.enum && !validations.enum.includes(value)) {
        throw new Error(`must be one of: ${validations.enum.join(', ')}`);
      }
      break;

    case 'number':
      if (typeof value !== 'number') {
        throw new Error('must be a number');
      }
      if (validations.min !== undefined && value < validations.min) {
        throw new Error(`must be at least ${validations.min}`);
      }
      if (validations.max !== undefined && value > validations.max) {
        throw new Error(`must be at most ${validations.max}`);
      }
      break;

    case 'boolean':
      if (typeof value !== 'boolean') {
        throw new Error('must be a boolean');
      }
      break;

    case 'array':
      if (!Array.isArray(value)) {
        throw new Error('must be an array');
      }
      break;

    case 'object':
      if (typeof value !== 'object' || value === null || Array.isArray(value)) {
        throw new Error('must be an object');
      }
      break;

    case 'date':
      if (!(value instanceof Date) && isNaN(Date.parse(String(value)))) {
        throw new Error('must be a valid date');
      }
      break;
  }
};

/**
 * Validate product creation request
 */
export const validateCreateProduct = (category: string) => createValidation([
  body('name')
    .notEmpty().withMessage('Name is required')
    .isString().withMessage('Name must be a string')
    .isLength({ min: 1, max: 255 }).withMessage('Name must be between 1 and 255 characters'),

  body('price')
    .notEmpty().withMessage('Price is required')
    .isFloat({ min: 0 }).withMessage('Price must be a positive number'),

  body('description')
    .optional()
    .isString().withMessage('Description must be a string')
    .isLength({ max: 2000 }).withMessage('Description must not exceed 2000 characters'),

  body('category')
    .notEmpty().withMessage('Category is required')
    .isString().withMessage('Category must be a string')
    .custom(value => {
      if (!PRODUCT_CATEGORIES[value]) {
        throw new Error(`Invalid category: ${value}`);
      }
      return true;
    }),

  body('image')
    .optional()
    .isURL().withMessage('Image must be a valid URL'),

  body('sku')
    .notEmpty().withMessage('SKU is required')
    .isString().withMessage('SKU must be a string')
    .isLength({ min: 1, max: 50 }).withMessage('SKU must be between 1 and 50 characters'),

  body('stock')
    .optional()
    .isInt({ min: 0 }).withMessage('Stock must be a non-negative integer'),

  body('status')
    .optional()
    .isIn(Object.values(ProductStatus)).withMessage('Invalid status'),

  body('tags')
    .optional()
    .isArray().withMessage('Tags must be an array')
    .custom((value: string[]) => {
      if (!value.every(tag => typeof tag === 'string' && tag.length > 0)) {
        throw new Error('All tags must be non-empty strings');
      }
      return true;
    }),

  ...buildAttributeValidations(category)
]);

/**
 * Validate product update request
 */
export const validateUpdateProduct = (category: string) => createValidation([
  param('id')
    .isInt({ min: 1 }).withMessage('Invalid product ID'),

  body('name')
    .optional()
    .isString().withMessage('Name must be a string')
    .isLength({ min: 1, max: 255 }).withMessage('Name must be between 1 and 255 characters'),

  body('price')
    .optional()
    .isFloat({ min: 0 }).withMessage('Price must be a positive number'),

  body('description')
    .optional()
    .isString().withMessage('Description must be a string')
    .isLength({ max: 2000 }).withMessage('Description must not exceed 2000 characters'),

  body('image')
    .optional()
    .isURL().withMessage('Image must be a valid URL'),

  body('stock')
    .optional()
    .isInt({ min: 0 }).withMessage('Stock must be a non-negative integer'),

  body('status')
    .optional()
    .isIn(Object.values(ProductStatus)).withMessage('Invalid status'),

  body('tags')
    .optional()
    .isArray().withMessage('Tags must be an array')
    .custom((value: string[]) => {
      if (!value.every(tag => typeof tag === 'string' && tag.length > 0)) {
        throw new Error('All tags must be non-empty strings');
      }
      return true;
    }),

  ...buildAttributeValidations(category)
]);

/**
 * Validate product query parameters
 */
export const validateProductQuery = createValidation([
  query('page')
    .optional()
    .isInt({ min: 1 }).withMessage('Page must be a positive integer')
    .toInt(),

  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100')
    .toInt(),

  query('category')
    .optional()
    .isString().withMessage('Category must be a string')
    .custom(value => {
      if (!PRODUCT_CATEGORIES[value]) {
        throw new Error(`Invalid category: ${value}`);
      }
      return true;
    }),

  query('search')
    .optional()
    .isString().withMessage('Search must be a string')
    .isLength({ min: 1, max: 100 }).withMessage('Search must be between 1 and 100 characters'),

  query('sort')
    .optional()
    .isString().withMessage('Sort must be a string')
    .custom((value, { req }) => {
      const category = req.query.category;
      if (category && PRODUCT_CATEGORIES[category]) {
        const validFields = PRODUCT_CATEGORIES[category].sortableFields;
        if (!validFields.includes(value)) {
          throw new Error(`Invalid sort field for category ${category}`);
        }
      }
      return true;
    }),

  query('sortDirection')
    .optional()
    .isIn(['asc', 'desc']).withMessage('Sort direction must be asc or desc'),

  query('status')
    .optional()
    .isIn(Object.values(ProductStatus)).withMessage('Invalid status'),

  query('minPrice')
    .optional()
    .isFloat({ min: 0 }).withMessage('Minimum price must be a positive number')
    .toFloat(),

  query('maxPrice')
    .optional()
    .isFloat({ min: 0 }).withMessage('Maximum price must be a positive number')
    .toFloat()
    .custom((value, { req }) => {
      const minPrice = req.query.minPrice;
      if (minPrice && value < minPrice) {
        throw new Error('Maximum price must be greater than minimum price');
      }
      return true;
    }),

  query('tags')
    .optional()
    .isArray().withMessage('Tags must be an array')
    .custom((value: string[]) => {
      if (!value.every(tag => typeof tag === 'string' && tag.length > 0)) {
        throw new Error('All tags must be non-empty strings');
      }
      return true;
    })
]);

