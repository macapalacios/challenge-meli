// Common types and interfaces used across the application

export interface ApiSuccessResponse<T = any> {
  status: 'success';
  data: T;
  message?: string;
}

export interface ApiErrorResponse {
  status: 'error';
  error: string;
  code?: string;
  details?: any;
}

export interface PaginationParams {
  page: number;
  limit: number;
  offset: number;
}

export interface PaginationMeta {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  itemsPerPage: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface HealthCheckResponse {
  status: 'OK' | 'ERROR';
  message: string;
  environment: string;
  version: string;
  database: {
    type: string;
    connected: boolean;
  };
  timestamp: string;
}


// Request validation types
export interface ValidationResult {
  isValid: boolean;
  errors: ValidationError[];
}

export interface ValidationError {
  field: string;
  message: string;
  value?: any;
  code?: string;
}

