/**
 * Product Filters Service
 * 
 * @description Servicio para manejo de filtros dinámicos de productos
 * @module services/productFilters
 */

import { Op, WhereOptions } from 'sequelize';
import { 
  Product,
  ProductQueryParams,
  PRODUCT_CATEGORIES,
  FilterOption
} from '../types/product';

/**
 * Build dynamic where clause for product filtering
 * 
 * @param {ProductQueryParams} params - Query parameters
 * @returns {WhereOptions} Sequelize where clause
 */
export const buildWhereClause = (params: ProductQueryParams): WhereOptions => {
  const where: WhereOptions = {};

  // Basic filters
  if (params.category) {
    where.category = params.category;
  }

  if (params.status) {
    where.status = params.status;
  }

  if (params.minPrice !== undefined || params.maxPrice !== undefined) {
    where.price = {};
    if (params.minPrice !== undefined) {
      where.price[Op.gte] = params.minPrice;
    }
    if (params.maxPrice !== undefined) {
      where.price[Op.lte] = params.maxPrice;
    }
  }

  if (params.search) {
    where[Op.or] = [
      { name: { [Op.iLike]: `%${params.search}%` } },
      { description: { [Op.iLike]: `%${params.search}%` } },
      { sku: { [Op.iLike]: `%${params.search}%` } }
    ];
  }

  if (params.tags && params.tags.length > 0) {
    where.tags = {
      [Op.overlap]: params.tags
    };
  }

  // Dynamic attribute filters
  if (params.category && params.attributes) {
    const categoryDef = PRODUCT_CATEGORIES[params.category];
    if (categoryDef) {
      Object.entries(params.attributes).forEach(([key, value]) => {
        const attrDef = categoryDef.attributes[key];
        if (attrDef) {
          where[`attributes.${key}`] = buildAttributeFilter(value, attrDef.type);
        }
      });
    }
  }

  return where;
};

/**
 * Build filter for specific attribute type
 * 
 * @param {unknown} value - Filter value
 * @param {string} type - Attribute type
 * @returns {WhereOptions} Sequelize where clause for the attribute
 */
const buildAttributeFilter = (value: unknown, type: string): WhereOptions => {
  switch (type) {
    case 'string':
      return typeof value === 'string' 
        ? { [Op.iLike]: `%${value}%` }
        : value;

    case 'number':
      if (typeof value === 'object' && value !== null) {
        const numFilter: WhereOptions = {};
        if ('min' in value) numFilter[Op.gte] = value.min;
        if ('max' in value) numFilter[Op.lte] = value.max;
        return numFilter;
      }
      return value;

    case 'array':
      return Array.isArray(value)
        ? { [Op.overlap]: value }
        : { [Op.contains]: [value] };

    case 'boolean':
      return value;

    case 'object':
      return typeof value === 'object' && value !== null
        ? buildNestedAttributeFilter(value as Record<string, unknown>)
        : value;

    default:
      return value;
  }
};

/**
 * Build filter for nested object attributes
 * 
 * @param {Record<string, unknown>} value - Nested filter object
 * @returns {WhereOptions} Sequelize where clause for nested attributes
 */
const buildNestedAttributeFilter = (value: Record<string, unknown>): WhereOptions => {
  const filter: WhereOptions = {};
  
  Object.entries(value).forEach(([key, val]) => {
    if (typeof val === 'object' && val !== null && !Array.isArray(val)) {
      // Handle range filters for numeric values
      if ('min' in val || 'max' in val) {
        filter[key] = {};
        if ('min' in val) filter[key][Op.gte] = val.min;
        if ('max' in val) filter[key][Op.lte] = val.max;
      } else {
        filter[key] = buildNestedAttributeFilter(val as Record<string, unknown>);
      }
    } else {
      filter[key] = val;
    }
  });

  return filter;
};

/**
 * Get available filter options for a category
 * 
 * @param {string} category - Product category
 * @param {Product[]} products - List of products to analyze
 * @returns {Record<string, FilterOption[]>} Available filter options
 */
export const getAvailableFilters = (
  category: string,
  products: Product[]
): Record<string, FilterOption[]> => {
  const filters: Record<string, FilterOption[]> = {};
  const categoryDef = PRODUCT_CATEGORIES[category];

  if (!categoryDef) {
    return filters;
  }

  // Get unique values and counts for each filterable field
  categoryDef.filters.forEach(field => {
    const values = new Map<string | number | boolean, number>();

    products.forEach(product => {
      let fieldValue: unknown;

      // Handle nested paths (e.g., 'attributes.size')
      if (field.includes('.')) {
        const [parent, child] = field.split('.');
        fieldValue = product[parent as keyof Product]?.[child];
      } else {
        fieldValue = product[field as keyof Product];
      }

      if (Array.isArray(fieldValue)) {
        // Handle array values (e.g., tags)
        fieldValue.forEach(val => {
          values.set(val, (values.get(val) || 0) + 1);
        });
      } else if (fieldValue !== undefined && fieldValue !== null) {
        // Handle scalar values
        values.set(fieldValue as string | number | boolean, 
          (values.get(fieldValue as string | number | boolean) || 0) + 1);
      }
    });

    // Convert to FilterOption array
    filters[field] = Array.from(values.entries()).map(([value, count]) => ({
      value,
      label: String(value),
      count
    }));
  });

  return filters;
};

/**
 * Build order clause for product sorting
 * 
 * @param {string} sort - Field to sort by
 * @param {string} direction - Sort direction ('asc' or 'desc')
 * @param {string} category - Product category
 * @returns {Array} Sequelize order clause
 */
export const buildOrderClause = (
  sort: string | undefined,
  direction: 'asc' | 'desc' = 'asc',
  category?: string
): Array<[string, string]> => {
  if (!sort) {
    return [['createdAt', 'DESC']];
  }

  // Validate sortable field for category
  if (category) {
    const categoryDef = PRODUCT_CATEGORIES[category];
    if (categoryDef && !categoryDef.sortableFields.includes(sort)) {
      return [['createdAt', 'DESC']];
    }
  }

  // Handle nested sort fields
  if (sort.includes('.')) {
    const [parent, child] = sort.split('.');
    return [[`${parent}.${child}`, direction.toUpperCase()]];
  }

  return [[sort, direction.toUpperCase()]];
};

