/**
 * Product Types
 * 
 * @description Interfaces y tipos para productos con atributos dinámicos
 * @module types/product
 */

// Tipos base para atributos dinámicos
export type AttributeType = 'string' | 'number' | 'boolean' | 'date' | 'array' | 'object';

export interface AttributeDefinition {
  type: AttributeType;
  required: boolean;
  label: string;
  description?: string;
  defaultValue?: unknown;
  validations?: {
    min?: number;
    max?: number;
    pattern?: string;
    enum?: unknown[];
    minLength?: number;
    maxLength?: number;
    items?: AttributeDefinition; // Para arrays
    properties?: Record<string, AttributeDefinition>; // Para objetos
  };
}

// Definición de categoría y sus atributos
export interface CategoryDefinition {
  id: number;
  name: string;
  description: string;
  attributes: Record<string, AttributeDefinition>;
  filters: Array<keyof Product | string>; // Campos por los que se puede filtrar
  sortableFields: Array<keyof Product | string>; // Campos por los que se puede ordenar
}

export type Tag = 'new' | 'kids' | 'bestseller' 
// Producto base
export interface Product<T = unknown>{
  id: number;
  name: string;
  price: number;
  description: string;
  category: CategoryDefinition[];
  image: string;
  sku: string;
  stock: number;
  status: ProductStatus;
  tags: Tag[];
  createdAt: Date;
  updatedAt: Date;
}

// Estados posibles de un producto
export enum ProductStatus {
  DRAFT = 'draft',
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  DISCONTINUED = 'discontinued'
}

// Interfaces para respuestas de API
export interface ProductListResponse<T = unknown> {
  products: Product<T>[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    itemsPerPage: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  };
  filters: {
    available: Record<string, FilterOption[]>;
    applied: Record<string, T>;
  };
}

export interface FilterOption<T = unknown> {
  value: T;
  label: string;
  count: number;
}

// Parámetros de consulta
export interface ProductQueryParams<T = unknown> {
  page: number;
  limit: number;
  category?: string;
  search?: string;
  sort?: string;
  sortDirection?: 'asc' | 'desc';
  status?: ProductStatus;
  minPrice?: number;
  maxPrice?: number;
  tags?: string[];
  attributes?: Record<string, T>;
}

export interface CategoryDefinition<T = unknown> {
  id: number;
  name: string;
  description: string;
  attributes: Record<string, AttributeDefinition>;
  
  filters: Array<keyof Product | string>; // Campos por los que se puede filtrar
  sortableFields: Array<keyof Product | string>; // Campos por los que se puede ordenar
}

export interface CategoryElectronics<T = unknown> extends CategoryDefinition<T> {
 
    attributes: {
      brand: {
        type: 'string',
        required: true,
        label: 'Brand',
        validations: {
          minLength: 1,
          maxLength: 50
        }
      },
      model: {
        type: 'string',
        required: true,
        label: 'Model',
        validations: {
          minLength: 1,
          maxLength: 100
        }
      },
      specifications: {
        type: 'object',
        required: true,
        label: 'Specifications',
        validations: {
          properties: {
            processor: {
              type: 'string',
              required: false,
              label: 'Processor'
            },
            ram: {
              type: 'string',
              required: false,
              label: 'RAM'
            },
            storage: {
              type: 'string',
              required: false,
              label: 'Storage'
            }
          }
        }
      },
      warranty: {
        type: 'object',
        required: true,
        label: 'Warranty',
        validations: {
          properties: {
            months: {
              type: 'number',
              required: true,
              label: 'Duration (months)'
            },
            type: {
              type: 'string',
              required: true,
              label: 'Type'
            }
          }
        }
      }
    },
    filters: ['brand', 'price', 'attributes.specifications.processor', 'attributes.warranty.months'],
    sortableFields: ['name', 'price', 'createdAt']
  
}

export interface CategoryClothing<T = unknown> extends CategoryDefinition<T> {
  
    attributes: {
      size: {
        type: 'string',
        required: true,
        label: 'Size',
        validations: {
          enum: ['XS', 'S', 'M', 'L', 'XL', 'XXL']
        }
      },
      color: {
        type: 'string',
        required: true,
        label: 'Color'
      },
      material: {
        type: 'array',
        required: true,
        label: 'Materials',
        validations: {
          items: {
            type: 'string',
            required: true,
            label: 'Material'
          }
        }
      },
      measurements: {
        type: 'object',
        required: true,
        label: 'Measurements',
        validations: {
          properties: {
            chest: {
              type: 'number',
              required: true,
              label: 'Chest (cm)'
            },
            waist: {
              type: 'number',
              required: true,
              label: 'Waist (cm)'
            },
            length: {
              type: 'number',
              required: true,
              label: 'Length (cm)'
            }
          }
        }
      }
    },
    filters: ['attributes.size', 'attributes.color', 'attributes.material', 'price'],
    sortableFields: ['name', 'price', 'createdAt']
  }
