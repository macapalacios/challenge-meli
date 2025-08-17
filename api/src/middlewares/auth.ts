import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { JWTPayload } from '../types/auth';
import { AuthenticationError, AuthorizationError } from './errorHandler';
import { Role } from '@/database/models/User';
import config from '../config/environment';

/**
 * JWT Service Class
 * 
 * @description Servicio para manejo de tokens JWT utilizando configuración centralizada
 *              Incluye generación, verificación y manejo de errores de tokens
 * 
 * @class JWTService
 */
export class JWTService {
  /**
   * JWT Secret Key from centralized configuration
   * @private
   * @static
   * @readonly
   */
  private static get secret(): string {
    return config.jwt.secret;
  }
  
  /**
   * JWT Expiration Time from centralized configuration
   * @private
   * @static
   * @readonly
   */
  private static get expiresIn(): string {
    return config.jwt.expiresIn;
  }

  /**
   * Generate JWT Token
   * 
   * @description Genera un token JWT firmado con los datos del usuario
   *              Utiliza configuración centralizada para secret y expiración
   * 
   * @static
   * @method generateToken
   * @param {JWTPayload} payload - Datos del usuario para incluir en el token
   * @param {number} payload.id - ID único del usuario
   * @param {string} payload.email - Email del usuario
   * @param {Role} payload.role - Rol del usuario ('admin' | 'user')
   * 
   * @returns {string} Token JWT firmado y listo para uso
   * 
   * @example
   * const token = JWTService.generateToken({
   *   id: 1,
   *   email: 'admin@example.com',
   *   role: 'admin'
   * });
   */
  static generateToken(payload: JWTPayload): string {
    const tokenPayload = {
      id: payload.id,
      email: payload.email,
      role: payload.role
    };
    return jwt.sign(tokenPayload, this.secret, { expiresIn: this.expiresIn } as any);
  }

  /**
   * Verify JWT Token
   * 
   * @description Verifica y decodifica un token JWT
   *              Maneja diferentes tipos de errores de JWT
   * 
   * @static
   * @method verifyToken
   * @param {string} token - Token JWT a verificar
   * 
   * @returns {JWTPayload} Datos decodificados del token
   * @returns {number} returns.id - ID del usuario
   * @returns {string} returns.email - Email del usuario
   * @returns {Role} returns.role - Rol del usuario
   * @returns {number} [returns.iat] - Timestamp de emisión
   * @returns {number} [returns.exp] - Timestamp de expiración
   * 
   * @throws {AuthenticationError} Token expirado, inválido o corrupto
   * 
   * @example
   * try {
   *   const decoded = JWTService.verifyToken(token);
   *   console.log(`User ID: ${decoded.id}, Role: ${decoded.role}`);
   * } catch (error) {
   *   console.error('Token verification failed:', error.message);
   * }
   */
  static verifyToken(token: string): JWTPayload {
    try {
      return jwt.verify(token, this.secret) as JWTPayload;
    } catch (error) {
      if (error instanceof jwt.TokenExpiredError) {
        throw new AuthenticationError('Token has expired');
      }
      if (error instanceof jwt.JsonWebTokenError) {
        throw new AuthenticationError('Invalid token');
      }
      throw new AuthenticationError('Token verification failed');
    }
  }
}

/**
 * Authentication Middleware
 * 
 * @description Middleware que autentica tokens JWT y establece req.user
 *              Extrae el token del header Authorization, lo verifica y decodifica
 * 
 * @function authenticate
 * @param {Request} req - Express request object
 * @param {Request} req.headers - Headers del request
 * @param {string} req.headers.authorization - Header Authorization con formato "Bearer <token>"
 * @param {Response} res - Express response object
 * @param {NextFunction} next - Express next middleware function
 * 
 * @returns {Promise<void>} Establece req.user y continúa al siguiente middleware
 * @throws {AuthenticationError} Token faltante, inválido o expirado
 * 
 * @example
 * // Header requerido:
 * Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
 * 
 * // Establece req.user con:
 * {
 *   id: 1,
 *   email: 'user@example.com',
 *   role: 'admin'
 * }
 */
export const authenticate = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AuthenticationError('Authorization header required. Format: Bearer <token>');
    }
    
    const token = authHeader.substring(7); // Remove 'Bearer ' prefix
    
    if (!token) {
      throw new AuthenticationError('Token not provided');
    }
    
    // Verify and decode JWT token
    const decoded = JWTService.verifyToken(token);
    
    // Set user data in request object for use in subsequent middlewares
    req.user = {
      id: decoded.id,
      email: decoded.email,
      name: decoded.email.split('@')[0], // Extract name from email for demo
      role: decoded.role
    };
    
    next();
  } catch (error) {
    next(error);
  }
};

/**
 * Authorization Middleware Factory
 * 
 * @description Factory que crea middlewares de autorización basados en roles
 *              Requiere que authenticate() haya sido ejecutado previamente
 * 
 * @function authorize
 * @param {...Role} roles - Lista de roles permitidos ('admin', 'user')
 * @returns {Function} Middleware de autorización configurado
 * 
 * @throws {AuthenticationError} Usuario no autenticado (req.user no existe)
 * @throws {AuthorizationError} Usuario autenticado pero sin permisos suficientes
 * 
 * @example
 * // Permitir solo admin
 * const adminOnly = authorize('admin');
 * 
 * // Permitir admin o user
 * const userOrAdmin = authorize('user', 'admin');
 */
export const authorize = (...roles: Role[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      if (!req.user) {
        throw new AuthenticationError('User not authenticated - authenticate middleware required');
      }

      if (!roles.includes(req.user.role)) {
        throw new AuthorizationError(`Access denied. Required roles: ${roles.join(', ')}. Current role: ${req.user.role}`);
      }

      next();
    } catch (error) {
      next(error);  
    }
  };
};
// Admin only middleware
export const adminOnly = authorize('admin');

// User or admin middleware
export const userOrAdmin = authorize('user', 'admin');

/**
 * Authentication and Authorization Module
 * 
 * @description Módulo completo de autenticación y autorización JWT
 *              Incluye servicios JWT, middlewares de autenticación y autorización
 * 
 * @module AuthModule
 * @requires jsonwebtoken
 * @requires ../types/auth.JWTPayload
 * @requires ./errorHandler.AuthenticationError
 * @requires ./errorHandler.AuthorizationError
 * 
 * @exports {Function} authenticate - Middleware de autenticación JWT
 * @exports {Function} authorize - Factory de middlewares de autorización
 * @exports {Function} adminOnly - Middleware que requiere rol admin
 * @exports {Function} userOrAdmin - Middleware que requiere rol user o admin
 * @exports {Class} JWTService - Servicio para generar y verificar tokens JWT
 * 
 * @example
 * // Uso básico en rutas
 * import { authenticate, adminOnly } from './middlewares/auth';
 * router.get('/admin-only', authenticate, adminOnly, controller);
 * 
 * @version 1.0.0
 */
export default {
  authenticate,
  authorize,
  adminOnly,
  userOrAdmin,
  JWTService,
};
