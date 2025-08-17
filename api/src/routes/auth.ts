import { Router, Request, Response } from 'express';
import { JWTService } from '../middlewares/auth';
import { validateAuthLoginMocked } from '../middlewares/validation';

const router: Router = Router();

/**
 * Mock Login Endpoint for Development and Testing
 * 
 * @route POST /api/auth/login
 * @description Este endpoint está mockeado para desarrollo y testing.
 *              No requiere credenciales reales, devuelve tokens válidos para ambos roles.
 * @access Public (no authentication required)
 * @middleware validateAuthLoginMocked - Aplica sanitización básica sin validación de campos
 * 
 * @param {Request} req - Express request object (body puede estar vacío)
 * @param {Response} res - Express response object
 * 
 * @returns {Object} JSON response con tokens de prueba
 * @returns {string} returns.message - Mensaje de confirmación
 * @returns {string} returns.tokenAdmin - JWT token para testing de endpoints admin
 * @returns {string} returns.tokenUser - JWT token para testing de endpoints user
 * 
 * @example
 * // Request
 * POST /api/auth/login
 * Content-Type: application/json
 * {} // body vacío o con cualquier contenido
 * 
 * @example
 * // Response 200
 * {
 *   "message": "Mock login successful - development tokens generated",
 *   "tokenAdmin": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
 *   "tokenUser": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
 * }
 * 
 * @throws {500} Error al generar tokens de autenticación
 */
router.post('/login', validateAuthLoginMocked, (req: Request, res: Response) => {
  try {
    /** Generar token JWT para usuario admin de prueba */
    const tokenAdmin = JWTService.generateToken({
      id: 1,
      email: 'admin@test.com',
      role: 'admin'
    });

    /** Generar token JWT para usuario regular de prueba */
    const tokenUser = JWTService.generateToken({
      id: 2,
      email: 'user@test.com',
      role: 'user'
    });

    /** 
     * Respuesta exitosa con ambos tokens para facilitar testing
     * @type {Object} Response body con tokens y mensaje de confirmación
     */
    res.status(200).json({ 
      message: 'Mock login successful - development tokens generated',
      tokenAdmin, 
      tokenUser 
    });
  } catch (error) {
    /**
     * Manejo de errores en caso de falla en la generación de tokens
     * @type {Object} Error response con status y mensaje de error
     */
    res.status(500).json({
      status: 'error',
      error: 'Failed to generate authentication tokens'
    });
  }
});

/**
 * Authentication Routes Module
 * 
 * @description Módulo de rutas para autenticación y autorización.
 *              Incluye endpoints mockeados para desarrollo y testing.
 * 
 * @module AuthRoutes
 * @requires express.Router
 * @requires ../middlewares/auth.JWTService
 * @requires ../middlewares/validation.validateAuthLoginMocked
 * 
 * @exports {Router} router - Express router con rutas de autenticación configuradas
 * 
 * @example
 * // Importar en app principal
 * import authRouter from './routes/auth';
 * app.use('/api/auth', authRouter);
 * 
 * @version 1.0.0
 * @since 2024
 */
export default router;
