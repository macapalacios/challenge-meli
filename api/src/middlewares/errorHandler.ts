import { Request, Response, NextFunction } from 'express';
import { ValidationError } from 'express-validator';
import { ApiErrorResponse } from '../types/common';

// Custom error class
export class AppError extends Error {
  public statusCode: number;
  public code?: string;

  constructor(message: string, statusCode: number = 500, code?: string) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;

    Error.captureStackTrace(this, this.constructor);
  }
}

// Validation error class
export class ValidationErrorClass extends AppError {
  public details: ValidationError[];

  constructor(message: string, details: ValidationError[]) {
    super(message, 400, 'VALIDATION_ERROR');
    this.details = details;
  }
}

// Authentication error
export class AuthenticationError extends AppError {
  constructor(message: string = 'Authentication required') {
    super(message, 401, 'AUTHENTICATION_ERROR');
  }
}

// Authorization error
export class AuthorizationError extends AppError {
  constructor(message: string = 'Insufficient permissions') {
    super(message, 403, 'FORBIDDEN_ERROR');
  }
}

// Not found error
export class NotFoundError extends AppError {
  constructor(resource: string = 'Resource') {
    super(`${resource} not found`, 404, 'NOT_FOUND_ERROR');
  }
}

// Main error handling middleware
export const globalErrorHandler = (
  err: Error,
): void => {
  let error = { ...err } as AppError;
  error.message = err.message;

  // Set default error properties if not set
  if (!error.statusCode) error.statusCode = 500;
};

// Async error wrapper
export const catchAsync = (fn: Function) => {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

// Handle unhandled routes
export const handleNotFound = (req: Request, res: Response, next: NextFunction): void => {
  const error = new NotFoundError(`Can't find ${req.originalUrl} on this server`);
  next(error);
};

export default globalErrorHandler;
