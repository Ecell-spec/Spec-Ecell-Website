import { NextResponse } from 'next/server';
import { ZodError } from 'zod';
import { apiError } from './api-response';

export class AppError extends Error {
  public statusCode: number;
  public code: string;
  public details?: any;

  constructor(message: string, statusCode: number = 400, code: string = 'APP_ERROR', details?: any) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}

export class UnauthorizedError extends AppError {
  constructor(message: string = 'Unauthorized access') {
    super(message, 401, 'UNAUTHORIZED');
  }
}

export class ForbiddenError extends AppError {
  constructor(message: string = 'Forbidden resource') {
    super(message, 403, 'FORBIDDEN');
  }
}

export class NotFoundError extends AppError {
  constructor(message: string = 'Resource not found') {
    super(message, 404, 'NOT_FOUND');
  }
}

export class ValidationError extends AppError {
  constructor(message: string = 'Validation error', details?: any) {
    super(message, 422, 'VALIDATION_ERROR', details);
  }
}

type ApiHandler = (req: Request, context?: any) => Promise<NextResponse>;

/**
 * Higher-order error handling middleware for API route handlers
 */
export function withErrorHandler(handler: ApiHandler): ApiHandler {
  return async (req: Request, context?: any) => {
    try {
      return await handler(req, context);
    } catch (err: any) {
      console.error('[API_ERROR_HANDLER]', err);

      if (err instanceof AppError) {
        return apiError(err.message, err.code, err.statusCode, err.details);
      }

      if (err instanceof ZodError) {
        const details = err.issues.map((issue) => ({
          field: issue.path.join('.'),
          message: issue.message,
        }));
        return apiError('Validation failed', 'VALIDATION_ERROR', 422, details);
      }

      return apiError(
        err.message || 'Internal Server Error',
        'INTERNAL_SERVER_ERROR',
        500
      );
    }
  };
}
