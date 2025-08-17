export interface User {
  id: number;
  email: string;
  name: string;
  password?: string;
  role: 'user' | 'admin';
  createdAt: Date;
  updatedAt: Date;
}

export interface AuthUser {
  id: number;
  email: string;
  name: string;
  role: 'user' | 'admin';
}

export interface JWTPayload {
  id: number;
  email: string;
  role: 'user' | 'admin';
  iat?: number;
  exp?: number;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  name: string;
  role?: 'user' | 'admin';
}

export interface LoginResponse {
  message: string;
  token: string;
  user: AuthUser;
}

export interface RegisterResponse {
  message: string;
  token: string;
  user: AuthUser;
}

export interface AuthError {
  error: string;
  code?: string;
}

export interface ValidationErrorResponse {
  error: string;
  details: Array<{
    field: string;
    message: string;
    value?: any;
    location?: string;
  }>;
}

// User creation interface (for internal use)
export interface CreateUserData {
  email: string;
  name: string;
  password: string;
  role?: 'user' | 'admin';
}

// User update interface
export interface UpdateUserData {
  email?: string;
  name?: string;
  password?: string;
  role?: 'user' | 'admin';
}

// Password change interface
export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

// User list response (admin only)
export interface UserListResponse {
  users: AuthUser[];
}

// User role update (admin only)
export interface UpdateUserRoleRequest {
  role: 'user' | 'admin';
}

// Extend Express Request interface to include user
declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}
