import { Request, Response, NextFunction } from 'express';
import { Product } from '../database/models';
import { 
  ProductListResponse, 
  ProductQueryParams
} from '../types/product';
import { catchAsync, NotFoundError } from '../middlewares/errorHandler';
import { Op } from 'sequelize';

/** @constant {number} DEFAULT_PAGE - Número de página por defecto para paginación */
const DEFAULT_PAGE = 1;

/** @constant {number} DEFAULT_LIMIT - Límite de elementos por página por defecto */
const DEFAULT_LIMIT = 10;

/**
 * Get All Products with Pagination and Filtering
 * 
 * @description Obtiene una lista paginada de productos con filtros opcionales
 *              por categoría y búsqueda de texto
 * 
 * @async
 * @function getProducts
 * @param {Request} req - Express request object
 * @param {Request} req.query - Query parameters
 * @param {string} [req.query.page] - Número de página (default: 1)
 * @param {string} [req.query.limit] - Elementos por página (default: 10)
 * @param {string} [req.query.category] - Filtro por categoría
 * @param {string} [req.query.search] - Término de búsqueda en nombre/descripción
 * @param {Response} res - Express response object
 * @param {NextFunction} next - Express next middleware function
 * 
 * @returns {Promise<void>} JSON response con productos paginados
 * @returns {Object} response.body - Respuesta con productos y paginación
 * @returns {Array} response.body.products - Array de productos encontrados
 * @returns {Object} response.body.pagination - Información de paginación
 * @returns {number} response.body.pagination.currentPage - Página actual
 * @returns {number} response.body.pagination.totalPages - Total de páginas
 * @returns {number} response.body.pagination.totalItems - Total de elementos
 * @returns {number} response.body.pagination.itemsPerPage - Elementos por página
 * @returns {boolean} response.body.pagination.hasNextPage - Tiene página siguiente
 * @returns {boolean} response.body.pagination.hasPrevPage - Tiene página anterior
 * 
 * @throws {ValidationError} Error de validación en parámetros de query
 * @throws {DatabaseError} Error de conexión a base de datos
 * 
 * @example
 * // GET /api/products?page=1&limit=10&category=electronics&search=phone
 * // Response:
 * {
 *   "products": [...],
 *   "pagination": {
 *     "currentPage": 1,
 *     "totalPages": 5,
 *     "totalItems": 50,
 *     "itemsPerPage": 10,
 *     "hasNextPage": true,
 *     "hasPrevPage": false
 *   }
 * }
 */
export const getProducts = catchAsync(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const queryParams: ProductQueryParams = {
        page: parseInt(req.query.page as string) || DEFAULT_PAGE,
        limit: parseInt(req.query.limit as string) || DEFAULT_LIMIT,
        category: req.query.category as string,
        search: req.query.search as string
    };
    
    const { page, limit, category, search } = queryParams;
    
    const offset = (page - 1) * (limit );
    
    // Build where clause
    const whereClause: any = {};
    
    if (category) {
        whereClause.category = {
            [Op.like]: `%${category}%`
        };
    }
    
    if (search) {
        whereClause[Op.or] = [
            { name: { [Op.like]: `%${search}%` } },
            { description: { [Op.like]: `%${search}%` } }
        ];
    }
    
    const { count, rows: products } = await Product.findAndCountAll({
        where: whereClause,
        limit,
        offset,
        order: [['createdAt', 'DESC']]
    });
    
    const totalPages = Math.ceil(count / (limit || DEFAULT_LIMIT));
    
    const response: ProductListResponse = {
        products,
        pagination: {
            currentPage: page,
            totalPages,
            totalItems: count,
            itemsPerPage: limit,
            hasNextPage: page < totalPages,
            hasPrevPage: page > 1
        }
    };
    
    res.status(200).json(response);
});

/**
 * Get Product by ID
 * 
 * @description Obtiene los detalles de un producto específico mediante su ID único
 * 
 * @async
 * @function getProductById
 * @param {Request} req - Express request object
 * @param {Request} req.params - Route parameters
 * @param {string} req.params.id - ID único del producto a obtener
 * @param {Response} res - Express response object
 * @param {NextFunction} next - Express next middleware function
 * 
 * @returns {Promise<void>} JSON response con detalles del producto
 * @returns {Object} response.body - Objeto producto con todos sus campos
 * @returns {number} response.body.id - ID único del producto
 * @returns {string} response.body.name - Nombre del producto
 * @returns {number} response.body.price - Precio del producto
 * @returns {string} response.body.description - Descripción del producto
 * @returns {string} response.body.category - Categoría del producto
 * @returns {string} response.body.image - URL de imagen del producto
 * @returns {string} response.body.createdAt - Fecha de creación
 * @returns {string} response.body.updatedAt - Fecha de última actualización
 * 
 * @throws {NotFoundError} Error 404 si el producto no existe
 * @throws {ValidationError} Error 400 si el ID no es válido
 * @throws {DatabaseError} Error de conexión a base de datos
 * 
 * @example
 * // GET /api/products/123
 * // Response:
 * {
 *   "id": 123,
 *   "name": "iPhone 15 Pro",
 *   "price": 999.99,
 *   "description": "Latest iPhone model",
 *   "category": "Electronics",
 *   "image": "https://example.com/iphone.jpg",
 *   "createdAt": "2024-01-01T00:00:00.000Z",
 *   "updatedAt": "2024-01-01T00:00:00.000Z"
 * }
 */
export const getProductById = catchAsync(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { id } = req.params;
    
    const product = await Product.findByPk(id);
    
    if (!product) {
        throw new NotFoundError('Product');
    }
    
    res.status(200).json(product);
});

/**
 * Get Products by Category
 * 
 * @description Obtiene lista de productos filtrados por categoría específica
 *              utilizando búsqueda parcial (LIKE) en el campo categoría
 * 
 * @async
 * @function getProductsByCategory
 * @param {Request} req - Express request object
 * @param {Request} req.params - Route parameters
 * @param {string} req.params.category - Categoría de productos a filtrar
 * @param {Response} res - Express response object
 * @param {NextFunction} next - Express next middleware function
 * 
 * @returns {Promise<void>} JSON response con lista de productos de la categoría
 * @returns {Array} response.body - Array de productos que coinciden con la categoría
 * @returns {Object} response.body[] - Objeto producto individual
 * @returns {number} response.body[].id - ID único del producto
 * @returns {string} response.body[].name - Nombre del producto
 * @returns {number} response.body[].price - Precio del producto
 * @returns {string} response.body[].description - Descripción del producto
 * @returns {string} response.body[].category - Categoría del producto
 * @returns {string} response.body[].image - URL de imagen del producto
 * @returns {string} response.body[].createdAt - Fecha de creación
 * @returns {string} response.body[].updatedAt - Fecha de última actualización
 * 
 * @throws {ValidationError} Error de validación en parámetro category
 * @throws {DatabaseError} Error de conexión a base de datos
 * 
 * @example
 * // GET /api/products/category/electronics
 * // Response:
 * [
 *   {
 *     "id": 1,
 *     "name": "iPhone 15",
 *     "category": "Electronics",
 *     ...
 *   },
 *   {
 *     "id": 2,
 *     "name": "Samsung Galaxy",
 *     "category": "Electronics",
 *     ...
 *   }
 * ]
 */
export const getProductsByCategory = catchAsync(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { category } = req.params;
    
    const products = await Product.findAll({
        where: {
            category: {
                [Op.like]: `%${category}%`
            }
        },
        order: [['createdAt', 'DESC']]
    });
    
    res.status(200).json(products);
});
