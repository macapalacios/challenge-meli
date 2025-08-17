/**
 * Product Model
 * 
 * @description Modelo Sequelize para productos con atributos dinámicos
 * @module database/models/Product
 */

import { DataTypes, Model, Optional, ValidationError } from 'sequelize';
import sequelize from '../sequelize';
import { 
  Product as ProductInterface,
  ProductStatus,
  CategoryDefinition,
  AttributeDefinition
} from '../../types/product';

// Product attributes interface
export interface ProductAttributes extends ProductInterface {}

// Optional attributes for creation
interface ProductCreationAttributes extends Optional<ProductAttributes, 'id' | 'createdAt' | 'updatedAt'> {}

/**
 * Product Model Class
 * 
 * @class Product
 * @extends Model<ProductAttributes, ProductCreationAttributes>
 */
export class Product extends Model<ProductAttributes, ProductCreationAttributes> implements ProductAttributes {
  public id!: number;
  public name!: string;
  public price!: number;
  public description!: string;
  public category!: CategoryDefinition;
  public image!: string;
  public sku!: string;
  public stock!: number;
  public status!: ProductStatus;
  public attributes!: Record<string, unknown>;
  public tags!: string[];
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;

  /**
   * Validate dynamic attributes based on category
   * 
   * @private
   * @param {Record<string, unknown>} attributes - Dynamic attributes to validate
   * @returns {void}
   * @throws {ValidationError} If validation fails
   */
  private validateAttributes(attributes: Record<string, unknown>): void {
    const categoryDef = PRODUCT_CATEGORIES[this.category];
    if (!categoryDef) {
      throw new ValidationError(`Invalid category: ${this.category}`);
    }

    const errors: string[] = [];

    // Validate each attribute against its definition
    Object.entries(categoryDef.attributes).forEach(([key, def]) => {
      const value = attributes[key];
      
      // Check required attributes
      if (def.required && value === undefined) {
        errors.push(`${key} is required for category ${this.category}`);
        return;
      }

      if (value !== undefined) {
        this.validateAttributeValue(key, value, def, errors);
      }
    });

    // Check for unknown attributes
    Object.keys(attributes).forEach(key => {
      if (!categoryDef.attributes[key]) {
        errors.push(`Unknown attribute ${key} for category ${this.category}`);
      }
    });

    if (errors.length > 0) {
      throw new ValidationError(errors.join(', '));
    }
  }

  /**
   * Validate a single attribute value
   * 
   * @private
   * @param {string} key - Attribute key
   * @param {unknown} value - Attribute value
   * @param {AttributeDefinition} def - Attribute definition
   * @param {string[]} errors - Array to collect validation errors
   */
  private validateAttributeValue(
    key: string,
    value: unknown,
    def: AttributeDefinition,
    errors: string[]
  ): void {
    const validations = def.validations || {};

    switch (def.type) {
      case 'string':
        if (typeof value !== 'string') {
          errors.push(`${key} must be a string`);
          return;
        }
        if (validations.minLength && value.length < validations.minLength) {
          errors.push(`${key} must be at least ${validations.minLength} characters`);
        }
        if (validations.maxLength && value.length > validations.maxLength) {
          errors.push(`${key} must be at most ${validations.maxLength} characters`);
        }
        if (validations.pattern && !new RegExp(validations.pattern).test(value)) {
          errors.push(`${key} has invalid format`);
        }
        if (validations.enum && !validations.enum.includes(value)) {
          errors.push(`${key} must be one of: ${validations.enum.join(', ')}`);
        }
        break;

      case 'number':
        if (typeof value !== 'number') {
          errors.push(`${key} must be a number`);
          return;
        }
        if (validations.min !== undefined && value < validations.min) {
          errors.push(`${key} must be at least ${validations.min}`);
        }
        if (validations.max !== undefined && value > validations.max) {
          errors.push(`${key} must be at most ${validations.max}`);
        }
        break;

      case 'boolean':
        if (typeof value !== 'boolean') {
          errors.push(`${key} must be a boolean`);
        }
        break;

      case 'array':
        if (!Array.isArray(value)) {
          errors.push(`${key} must be an array`);
          return;
        }
        if (validations.items) {
          value.forEach((item, index) => {
            this.validateAttributeValue(
              `${key}[${index}]`,
              item,
              validations.items as AttributeDefinition,
              errors
            );
          });
        }
        break;

      case 'object':
        if (typeof value !== 'object' || value === null || Array.isArray(value)) {
          errors.push(`${key} must be an object`);
          return;
        }
        if (validations.properties) {
          Object.entries(validations.properties).forEach(([propKey, propDef]) => {
            const propValue = (value as Record<string, unknown>)[propKey];
            if (propDef.required && propValue === undefined) {
              errors.push(`${key}.${propKey} is required`);
              return;
            }
            if (propValue !== undefined) {
              this.validateAttributeValue(
                `${key}.${propKey}`,
                propValue,
                propDef,
                errors
              );
            }
          });
        }
        break;

      case 'date':
        if (!(value instanceof Date) && isNaN(Date.parse(String(value)))) {
          errors.push(`${key} must be a valid date`);
        }
        break;
    }
  }
}

// Initialize the model
Product.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true
    },
    name: {
      type: DataTypes.STRING(255),
      allowNull: false,
      validate: {
        notEmpty: {
          msg: 'Name cannot be empty'
        },
        len: {
          args: [1, 255],
          msg: 'Name must be between 1 and 255 characters'
        }
      }
    },
    price: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      validate: {
        isDecimal: {
          msg: 'Price must be a valid decimal number'
        },
        min: {
          args: [0],
          msg: 'Price must be greater than or equal to 0'
        }
      }
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
      defaultValue: '',
      validate: {
        len: {
          args: [0, 2000],
          msg: 'Description must not exceed 2000 characters'
        }
      }
    },
    category: {
      type: DataTypes.STRING(100),
      allowNull: false,
      validate: {
        isValidCategory(value: string) {
          if (!PRODUCT_CATEGORIES[value]) {
            throw new Error(`Invalid category: ${value}`);
          }
        }
      }
    },
    image: {
      type: DataTypes.STRING(500),
      allowNull: true,
      defaultValue: 'https://via.placeholder.com/150',
      validate: {
        isUrl: {
          msg: 'Image must be a valid URL'
        }
      }
    },
    sku: {
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: true,
      validate: {
        notEmpty: {
          msg: 'SKU cannot be empty'
        },
        len: {
          args: [1, 50],
          msg: 'SKU must be between 1 and 50 characters'
        }
      }
    },
    stock: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      validate: {
        min: {
          args: [0],
          msg: 'Stock cannot be negative'
        }
      }
    },
    status: {
      type: DataTypes.ENUM(...Object.values(ProductStatus)),
      allowNull: false,
      defaultValue: ProductStatus.DRAFT
    },
    attributes: {
      type: DataTypes.JSONB,
      allowNull: false,
      defaultValue: {},
      validate: {
        isValidForCategory(value: Record<string, unknown>) {
          // @ts-ignore - 'this' typing in Sequelize validators
          this.validateAttributes(value);
        }
      }
    },
    tags: {
      type: DataTypes.ARRAY(DataTypes.STRING),
      allowNull: false,
      defaultValue: [],
      validate: {
        isValidTags(value: string[]) {
          if (!Array.isArray(value)) {
            throw new Error('Tags must be an array');
          }
          if (!value.every(tag => typeof tag === 'string' && tag.length > 0)) {
            throw new Error('All tags must be non-empty strings');
          }
        }
      }
    },
    createdAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    },
    updatedAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    }
  },
  {
    sequelize,
    modelName: 'Product',
    tableName: 'products',
    indexes: [
      {
        fields: ['category']
      },
      {
        fields: ['sku'],
        unique: true
      },
      {
        fields: ['status']
      },
      {
        fields: ['tags'],
        using: 'gin'
      },
      {
        fields: ['attributes'],
        using: 'gin'
      }
    ],
    hooks: {
      beforeValidate: (product: Product) => {
        // Trim string fields
        if (product.name) product.name = product.name.trim();
        if (product.description) product.description = product.description.trim();
        if (product.sku) product.sku = product.sku.trim();
        
        // Normalize tags
        if (Array.isArray(product.tags)) {
          product.tags = product.tags
            .map(tag => tag.trim().toLowerCase())
            .filter(tag => tag.length > 0);
        }
      }
    }
  }
);

export default Product;