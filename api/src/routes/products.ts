/**
 * Product Routes
 * 
 * @description Rutas para gestión de productos con atributos dinámicos
 * @module routes/products
 */

import { Router } from 'express';
import { authenticate, adminOnly } from '../middlewares/auth';
import { handleNotFound } from '../middlewares/errorHandler';
import {
  validateCreateProduct,
  validateUpdateProduct,
  validateProductQuery
} from '../middlewares/productValidation';
import * as productController from '../controllers/products';

const router: Router = Router();

/**
 * Get All Products with Dynamic Filtering
 * 
 * @route GET /api/products
 * @description Obtiene lista paginada de productos con filtros dinámicos según categoría
 * @access Public
 * @middleware validateProductQuery - Valida parámetros de query
 * @middleware handleNotFound - Maneja errores 404
 * 
 * @queryparam {number} [page=1] - Número de página
 * @queryparam {number} [limit=10] - Elementos por página
 * @queryparam {string} [category] - Filtrar por categoría
 * @queryparam {string} [search] - Buscar en nombre/descripción/SKU
 * @queryparam {string} [sort] - Campo para ordenar
 * @queryparam {string} [sortDirection=asc] - Dirección de ordenamiento
 * @queryparam {string} [status] - Estado del producto
 * @queryparam {number} [minPrice] - Precio mínimo
 * @queryparam {number} [maxPrice] - Precio máximo
 * @queryparam {string[]} [tags] - Filtrar por etiquetas
 * @queryparam {object} [attributes] - Filtros dinámicos por atributos
 * 
 * @returns {Object} Respuesta paginada con productos y filtros disponibles
 */
router.get(
  '/',
  validateProductQuery,
  productController.getProducts,
  handleNotFound
);

/**
 * Get Product Categories
 * 
 * @route GET /api/products/categories
 * @description Obtiene lista de categorías disponibles con sus atributos
 * @access Public
 * 
 * @returns {Object} Lista de categorías y sus definiciones
 */
router.get(
  '/categories',
  productController.getCategories
);

/**
 * Get Product by ID
 * 
 * @route GET /api/products/:id
 * @description Obtiene un producto específico por su ID
 * @access Public
 * @middleware handleNotFound - Maneja errores 404
 * 
 * @param {number} id - ID del producto
 * @returns {Object} Detalles del producto
 */
router.get(
  '/:id',
  productController.getProductById,
  handleNotFound
);

/**
 * Create Product
 * 
 * @route POST /api/products
 * @description Crea un nuevo producto con atributos dinámicos según categoría
 * @access Protected (Admin only)
 * @middleware authenticate - Verifica autenticación
 * @middleware adminOnly - Verifica rol admin
 * @middleware validateCreateProduct - Valida datos según categoría
 * 
 * @body {string} name - Nombre del producto
 * @body {number} price - Precio del producto
 * @body {string} category - Categoría del producto
 * @body {string} sku - SKU único del producto
 * @body {object} attributes - Atributos dinámicos según categoría
 * @body {string[]} [tags] - Etiquetas del producto
 * 
 * @returns {Object} Producto creado
 */
router.post(
  '/',
  authenticate,
  adminOnly,
  (req, res, next) => validateCreateProduct(req.body.category)(req, res, next),
  productController.createProduct
);

/**
 * Update Product
 * 
 * @route PUT /api/products/:id
 * @description Actualiza un producto existente
 * @access Protected (Admin only)
 * @middleware authenticate - Verifica autenticación
 * @middleware adminOnly - Verifica rol admin
 * @middleware validateUpdateProduct - Valida datos según categoría
 * 
 * @param {number} id - ID del producto
 * @returns {Object} Producto actualizado
 */
router.put(
  '/:id',
  authenticate,
  adminOnly,
  async (req, res, next) => {
    const product = await productController.getProductById(req, res, next);
    if (product) {
      return validateUpdateProduct(product.category)(req, res, next);
    }
    next();
  },
  productController.updateProduct
);

/**
 * Delete Product
 * 
 * @route DELETE /api/products/:id
 * @description Elimina un producto
 * @access Protected (Admin only)
 * @middleware authenticate - Verifica autenticación
 * @middleware adminOnly - Verifica rol admin
 * 
 * @param {number} id - ID del producto
 * @returns {Object} Confirmación de eliminación
 */
router.delete(
  '/:id',
  authenticate,
  adminOnly,
  productController.deleteProduct
);

/**
 * Get Product Stats
 * 
 * @route GET /api/products/stats
 * @description Obtiene estadísticas de productos por categoría
 * @access Protected (Admin only)
 * @middleware authenticate - Verifica autenticación
 * @middleware adminOnly - Verifica rol admin
 * 
 * @returns {Object} Estadísticas de productos
 */
router.get(
  '/stats',
  authenticate,
  adminOnly,
  productController.getProductStats
);

export default router;